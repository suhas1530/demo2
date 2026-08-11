const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  customerPhoto: String,
  customerLocation: String,
  customerType: String,
  companyName: String,
  rating: { type: Number, min: 1, max: 5, default: 5 },
  review: String,
  reviewTitle: String,
  reviewDate: { type: Date, default: Date.now },
  eventType: String,
  eventDate: Date,
  serviceUsed: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  packageUsed: String,

  reviewImage: String,
  reviewVideo: String,
  videoUrl: String,

  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  featured: { type: Boolean, default: false },
  showOnHomepage: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  adminNotes: String,

  source: { type: String, enum: ['Website', 'Google', 'Facebook', 'Instagram', 'WhatsApp', 'Direct Customer', 'Other'], default: 'Website' },

  verifiedCustomer: { type: Boolean, default: false },
  verifiedBooking: { type: Boolean, default: false },
  verifiedEvent: { type: Boolean, default: false },

  submittedByCustomer: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', testimonialSchema);
