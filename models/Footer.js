const mongoose = require('mongoose');

const footerSchema = new mongoose.Schema({
  logo: String,
  description: String,
  tagline: String,
  copyrightText: String,
  copyrightYear: { type: Number, default: () => new Date().getFullYear() },

  phone: String,
  whatsapp: String,
  email: String,
  address: String,
  businessHoursText: String,

  socialInstagram: String,
  socialFacebook: String,
  socialYoutube: String,
  socialWhatsapp: String,

  links: {
    aboutUs: { type: Boolean, default: true },
    services: { type: Boolean, default: true },
    gallery: { type: Boolean, default: true },
    events: { type: Boolean, default: true },
    contact: { type: Boolean, default: true },
    privacyPolicy: { type: Boolean, default: true },
    termsAndConditions: { type: Boolean, default: true },
    cancellationPolicy: { type: Boolean, default: true }
  },

  showLogo: { type: Boolean, default: true },
  showDescription: { type: Boolean, default: true },
  showContactInfo: { type: Boolean, default: true },
  showSocialMedia: { type: Boolean, default: true },
  showQuickLinks: { type: Boolean, default: true },
  showCopyright: { type: Boolean, default: true },

  privacyPolicyContent: String,
  termsContent: String,
  cancellationPolicyContent: String
}, { timestamps: true });

module.exports = mongoose.model('Footer', footerSchema);
