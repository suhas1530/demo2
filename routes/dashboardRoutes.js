const express = require('express');
const { protect } = require('../middleware/auth');
const Enquiry = require('../models/Enquiry');
const Event = require('../models/Event');
const Gallery = require('../models/Gallery');
const Service = require('../models/Service');
const Testimonial = require('../models/Testimonial');
const Offer = require('../models/Offer');
const Announcement = require('../models/Announcement');
const Broadcast = require('../models/Broadcast');
const Blog = require('../models/Blog');
const Invoice = require('../models/Invoice');
const VisitLog = require('../models/VisitLog');

const router = express.Router();

function startOfDay(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function endOfDay(d = new Date()) { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; }

router.get('/stats', protect, async (req, res) => {
  try {
    const today = startOfDay();
    const todayEnd = endOfDay();
    const yesterday = startOfDay(new Date(Date.now() - 86400000));
    const yesterdayEnd = endOfDay(new Date(Date.now() - 86400000));

    const [
      totalEnquiries, upcomingEvents, recentBookings, galleryCount, totalServices,
      totalTestimonialsPending, totalTestimonialsApproved, totalTestimonialsRejected,
      activeOffers, activeAnnouncements, activeBroadcasts, totalBlogs,
      newEnquiriesToday, newEnquiriesYesterday, confirmedBookings, completedEvents,
      cancelledBookings, pendingPayments, followUpsDueToday, websiteVisitsToday,
      revenueAgg
    ] = await Promise.all([
      Enquiry.countDocuments({ isDeleted: { $ne: true } }),
      Event.countDocuments({ status: 'Upcoming', isDeleted: { $ne: true } }),
      Enquiry.countDocuments({ isDeleted: { $ne: true } }).then(() => Enquiry.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).limit(10)),
      Gallery.countDocuments({ isDeleted: { $ne: true } }),
      Service.countDocuments({ isDeleted: { $ne: true } }),
      Testimonial.countDocuments({ status: 'Pending' }),
      Testimonial.countDocuments({ status: 'Approved' }),
      Testimonial.countDocuments({ status: 'Rejected' }),
      Offer.countDocuments({ status: 'Active', isDeleted: { $ne: true } }),
      Announcement.countDocuments({ status: 'Published', isDeleted: { $ne: true } }),
      Broadcast.countDocuments({ status: 'Published', isDeleted: { $ne: true } }),
      Blog.countDocuments({ isDeleted: { $ne: true } }),
      Enquiry.countDocuments({ enquiryDate: { $gte: today, $lte: todayEnd } }),
      Enquiry.countDocuments({ enquiryDate: { $gte: yesterday, $lte: yesterdayEnd } }),
      Enquiry.countDocuments({ bookingStatus: 'Booking Confirmed' }),
      Event.countDocuments({ status: 'Completed' }),
      Enquiry.countDocuments({ bookingStatus: 'Cancelled' }),
      Enquiry.countDocuments({ paymentStatus: { $in: ['Not Paid', 'Partially Paid'] } }),
      Enquiry.countDocuments({ nextFollowupDate: { $gte: today, $lte: todayEnd } }),
      VisitLog.countDocuments({ date: { $gte: today, $lte: todayEnd } }),
      Invoice.aggregate([{ $match: { isDeleted: { $ne: true } } }, { $group: { _id: null, total: { $sum: '$finalAmount' } } }])
    ]);

    const totalPackages = await Service.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      { $project: { count: { $size: '$packages' } } },
      { $group: { _id: null, total: { $sum: '$count' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalEnquiries,
        upcomingEvents,
        recentBookings: recentBookings.length,
        galleryCount,
        totalServices,
        totalPackages: totalPackages[0]?.total || 0,
        totalTestimonials: totalTestimonialsPending + totalTestimonialsApproved + totalTestimonialsRejected,
        testimonialsPending: totalTestimonialsPending,
        testimonialsApproved: totalTestimonialsApproved,
        testimonialsRejected: totalTestimonialsRejected,
        totalOffersActive: activeOffers,
        totalAnnouncementsActive: activeAnnouncements,
        totalBroadcastsActive: activeBroadcasts,
        totalBlogs,
        websiteVisitsToday,
        newEnquiriesToday,
        newEnquiriesYesterday,
        confirmedBookings,
        completedEvents,
        cancelledBookings,
        totalRevenue: revenueAgg[0]?.total || 0,
        pendingPayments,
        followUpsDueToday
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Chart data: enquiry trend (last 30 days), booking status distribution, revenue trend, service popularity
router.get('/charts', protect, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

    const enquiryTrend = await Enquiry.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const bookingStatusDistribution = await Enquiry.aggregate([
      { $group: { _id: '$bookingStatus', count: { $sum: 1 } } }
    ]);

    const revenueTrend = await Invoice.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$finalAmount' } } },
      { $sort: { _id: 1 } }
    ]);

    const servicePopularity = await Enquiry.aggregate([
      { $match: { selectedService: { $ne: null } } },
      { $group: { _id: '$selectedService', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } }
    ]);

    const trafficTrend = await VisitLog.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: { enquiryTrend, bookingStatusDistribution, revenueTrend, servicePopularity, trafficTrend }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// AI-assisted analysis: rule-based insight generation from real data (no external API dependency)
router.get('/ai-insights', protect, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
    const insights = [];

    const recentEnquiries = await Enquiry.find({ createdAt: { $gte: thirtyDaysAgo } });
    const eventTypeCounts = {};
    recentEnquiries.forEach((e) => {
      if (e.eventType) eventTypeCounts[e.eventType] = (eventTypeCounts[e.eventType] || 0) + 1;
    });
    const busiestType = Object.entries(eventTypeCounts).sort((a, b) => b[1] - a[1])[0];
    if (busiestType) {
      insights.push(`"${busiestType[0]}" is your busiest event type this month with ${busiestType[1]} enquiries.`);
    }

    const dueFollowUps = await Enquiry.countDocuments({ nextFollowupDate: { $lte: new Date() }, enquiryStatus: { $nin: ['Completed', 'Cancelled'] } });
    if (dueFollowUps > 0) {
      insights.push(`You have ${dueFollowUps} enquiries with overdue or due follow-ups — prioritize these to avoid losing bookings.`);
    }

    const unpaidCount = await Enquiry.countDocuments({ paymentStatus: 'Not Paid', bookingStatus: 'Booking Confirmed' });
    if (unpaidCount > 0) {
      insights.push(`${unpaidCount} confirmed bookings still have no payment recorded — consider sending payment reminders.`);
    }

    const pendingReviews = await Testimonial.countDocuments({ status: 'Pending' });
    if (pendingReviews > 0) {
      insights.push(`${pendingReviews} customer reviews are awaiting approval and are not yet visible on the website.`);
    }

    const last7 = await Enquiry.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } });
    const prev7 = await Enquiry.countDocuments({ createdAt: { $gte: new Date(Date.now() - 14 * 86400000), $lt: new Date(Date.now() - 7 * 86400000) } });
    if (prev7 > 0) {
      const change = (((last7 - prev7) / prev7) * 100).toFixed(0);
      insights.push(`Enquiries are ${change >= 0 ? 'up' : 'down'} ${Math.abs(change)}% compared to the previous 7 days.`);
    }

    if (insights.length === 0) insights.push('Not enough data yet to generate insights. Insights will appear as enquiries and bookings come in.');

    res.json({ success: true, data: insights });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
