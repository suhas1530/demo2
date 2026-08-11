const express = require('express');
const VisitLog = require('../models/VisitLog');
const Testimonial = require('../models/Testimonial');
const Service = require('../models/Service');
const Gallery = require('../models/Gallery');
const Event = require('../models/Event');
const Offer = require('../models/Offer');
const Announcement = require('../models/Announcement');
const Broadcast = require('../models/Broadcast');
const Blog = require('../models/Blog');
const ContactInfo = require('../models/ContactInfo');
const Branding = require('../models/Branding');
const Footer = require('../models/Footer');
const { Slider, AboutUs, HomeServicesBlock, Hero } = require('../models/HomeContent');
const makeUploader = require('../middleware/upload');

const router = express.Router();
const testimonialUploader = makeUploader('testimonials');

const now = () => new Date();

// ---------- Tracking & submissions ----------

router.post('/track-visit', async (req, res) => {
  try {
    await VisitLog.create({ path: req.body.path, ip: req.ip, userAgent: req.headers['user-agent'] });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/submit-review', testimonialUploader.single('photo'), async (req, res) => {
  try {
    const { customerName, email, phone, eventType, serviceUsed, rating, review } = req.body;
    const testimonial = await Testimonial.create({
      customerName, rating, review, eventType, serviceUsed,
      customerPhoto: req.file ? `/uploads/testimonials/${req.file.filename}` : undefined,
      status: 'Pending',
      submittedByCustomer: true,
      source: 'Website'
    });
    res.status(201).json({ success: true, message: 'Thank you! Your review has been submitted and is awaiting approval.', data: { id: testimonial._id } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ---------- Services ----------

router.get('/services', async (req, res) => {
  try {
    const { category, featured, popular, homepage } = req.query;
    const query = { isDeleted: { $ne: true }, status: { $in: ['Active', 'Published'] } };
    if (category) query.serviceCategory = category;
    if (featured === 'true') query.featured = true;
    if (popular === 'true') query.popular = true;
    if (homepage === 'true') query.showOnHomepage = true;
    const services = await Service.find(query).sort({ displayOrder: 1, createdAt: -1 });
    res.json({ success: true, data: services });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/services/:slug', async (req, res) => {
  try {
    const service = await Service.findOne({ slug: req.params.slug, isDeleted: { $ne: true }, status: { $in: ['Active', 'Published'] } });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    const related = await Service.find({
      _id: { $ne: service._id }, isDeleted: { $ne: true }, status: { $in: ['Active', 'Published'] },
      serviceCategory: service.serviceCategory
    }).limit(4);
    const testimonials = await Testimonial.find({ status: 'Approved', serviceUsed: service._id }).limit(6);
    res.json({ success: true, data: { service, relatedServices: related, testimonials } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Gallery ----------

router.get('/gallery', async (req, res) => {
  try {
    const { eventType } = req.query;
    const query = { isDeleted: { $ne: true }, status: { $in: ['Active', 'Published'] } };
    if (eventType) query.eventType = eventType;
    const items = await Gallery.find(query).sort({ displayOrder: 1, createdAt: -1 });
    const categories = await Gallery.distinct('eventType', { isDeleted: { $ne: true }, status: { $in: ['Active', 'Published'] } });
    res.json({ success: true, data: items, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Events ----------

router.get('/events', async (req, res) => {
  try {
    const { section } = req.query; // 'upcoming' | 'past'
    const query = { isDeleted: { $ne: true } };
    if (section === 'upcoming') query.status = { $in: ['Upcoming', 'Ongoing'] };
    else if (section === 'past') query.status = { $in: ['Completed'] };
    else query.status = { $nin: ['Cancelled'] };
    const events = await Event.find(query).sort({ eventDate: section === 'past' ? -1 : 1 });
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/events/:slug', async (req, res) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug, isDeleted: { $ne: true } });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Testimonials (approved only) ----------

router.get('/testimonials', async (req, res) => {
  try {
    const { homepage, serviceId } = req.query;
    const query = { status: 'Approved' };
    if (homepage === 'true') query.showOnHomepage = true;
    if (serviceId) query.serviceUsed = serviceId;
    const testimonials = await Testimonial.find(query).sort({ displayOrder: 1, createdAt: -1 });
    res.json({ success: true, data: testimonials });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Offers (active + within validity window) ----------

router.get('/offers', async (req, res) => {
  try {
    const t = now();
    const offers = await Offer.find({
      isDeleted: { $ne: true },
      status: 'Active',
      $and: [
        { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: t } }] },
        { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: t } }] }
      ]
    }).sort({ createdAt: -1 });
    res.json({ success: true, data: offers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Announcements (published + within window) ----------

router.get('/announcements', async (req, res) => {
  try {
    const t = now();
    const { location } = req.query; // header | homepage | popup | footer
    const query = {
      isDeleted: { $ne: true },
      status: 'Published',
      $and: [
        { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: t } }] },
        { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: t } }] }
      ]
    };
    if (location === 'header') query.showOnHeader = true;
    if (location === 'homepage') query.showOnHomepage = true;
    if (location === 'popup') query.showAsPopup = true;
    if (location === 'footer') query.showInFooter = true;
    const items = await Announcement.find(query).sort({ priority: -1, createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Broadcasts (published + within window) ----------

router.get('/broadcasts', async (req, res) => {
  try {
    const t = now();
    const items = await Broadcast.find({
      isDeleted: { $ne: true },
      status: 'Published',
      $and: [
        { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: t } }] },
        { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: t } }] }
      ]
    }).sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Blogs (published only) ----------

router.get('/blogs', async (req, res) => {
  try {
    const items = await Blog.find({ isDeleted: { $ne: true }, status: 'Published' }).sort({ displayOrder: 1, createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/blogs/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, isDeleted: { $ne: true }, status: 'Published' });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- Site-wide bundle (branding, footer, contact, hero, slider, about, services block) ----------

router.get('/site-config', async (req, res) => {
  try {
    const [branding, footer, contact, hero, sliders, about, servicesBlock] = await Promise.all([
      Branding.findOne(),
      Footer.findOne(),
      ContactInfo.findOne(),
      Hero.findOne(),
      Slider.find({ isDeleted: { $ne: true }, status: 'Active' }).sort({ displayOrder: 1 }),
      AboutUs.findOne(),
      HomeServicesBlock.findOne()
    ]);
    res.json({
      success: true,
      data: {
        branding: branding || {},
        footer: footer || {},
        contact: contact || {},
        hero: hero || {},
        sliders: sliders || [],
        about: about && about.status === 'Published' ? about : null,
        servicesBlock: servicesBlock && servicesBlock.status === 'Published' ? servicesBlock : null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

