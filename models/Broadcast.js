const mongoose = require('mongoose');

const broadcastSchema = new mongoose.Schema({
  title: { type: String, required: true },
  heading: String,
  description: String,
  message: String,
  image: String,
  bannerImage: String,
  promotionalVideo: String,

  type: { type: String, enum: ['Announcement', 'Offer', 'Promotion', 'Event Announcement', 'Festival Greeting', 'Service Update', 'Important Information', 'General Notification'], default: 'Announcement' },
  targetAudience: { type: String, enum: ['All Customers', 'Previous Customers', 'New Customers', 'Selected Customers', 'Confirmed Customers', 'Enquiry Customers'], default: 'All Customers' },

  displayOptions: [String], // Website Banner, Homepage Popup, Announcement Bar, WhatsApp Message, Email Message, Social Media Content

  startDate: Date,
  startTime: String,
  endDate: Date,
  endTime: String,
  publishImmediately: { type: Boolean, default: true },

  status: { type: String, enum: ['Draft', 'Scheduled', 'Published', 'Expired', 'Disabled'], default: 'Draft' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Broadcast', broadcastSchema);
