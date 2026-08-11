const mongoose = require('mongoose');

const businessHourSchema = new mongoose.Schema({
  day: String,
  isClosed: { type: Boolean, default: false },
  openTime: String,
  closeTime: String
}, { _id: false });

const socialLinkSchema = new mongoose.Schema({
  url: String,
  enabled: { type: Boolean, default: true }
}, { _id: false });

const contactInfoSchema = new mongoose.Schema({
  businessName: String,
  phone: String,
  alternatePhone: String,
  whatsapp: String,
  email: String,
  alternateEmail: String,
  supportNumber: String,
  businessHours: [businessHourSchema],

  addressLine1: String,
  addressLine2: String,
  area: String,
  city: String,
  state: String,
  country: String,
  pincode: String,
  landmark: String,

  googleMapsLocation: String,
  googleMapsUrl: String,
  googleMapsEmbed: String,

  social: {
    instagram: socialLinkSchema,
    facebook: socialLinkSchema,
    youtube: socialLinkSchema,
    whatsapp: socialLinkSchema,
    googleBusiness: socialLinkSchema
  },

  businessDescription: String,
  shortBusinessDescription: String,
  aboutBusiness: String,
  yearsOfExperience: Number,
  servicesOffered: [String],
  serviceAreas: [String],

  contactPageTitle: String,
  contactPageDescription: String,
  contactFormHeading: String,
  contactFormDescription: String,
  thankYouMessage: { type: String, default: 'Thank you for contacting Shine Magics. Our team will contact you shortly.' },
  contactFormEnabled: { type: Boolean, default: true },

  status: { type: String, enum: ['Draft', 'Published'], default: 'Published' }
}, { timestamps: true });

module.exports = mongoose.model('ContactInfo', contactInfoSchema);
