const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  offerName: { type: String, required: true },
  offerTitle: String,
  offerDescription: String,
  offerImage: String,
  offerBanner: String,
  offerCode: String,
  offerType: String,

  percentageDiscount: Number,
  fixedAmountDiscount: Number,
  minimumBookingAmount: Number,
  maximumDiscount: Number,
  specialPackagePrice: Number,

  startDate: Date,
  endDate: Date,
  bookingDeadline: Date,

  applicableService: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  applicablePackage: String,
  applicableEventType: String,

  eligibility: { type: String, enum: ['All Customers', 'New Customers', 'Existing Customers', 'Selected Customers'], default: 'All Customers' },

  status: { type: String, enum: ['Active', 'Scheduled', 'Expired', 'Disabled'], default: 'Active' },

  promotionText: String,
  promotionalBanner: String,
  whatsappMessage: String,
  socialMediaMessage: String,
  termsAndConditions: String,

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);
