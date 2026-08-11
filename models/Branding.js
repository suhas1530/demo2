const mongoose = require('mongoose');

const brandingSchema = new mongoose.Schema({
  mainLogo: String,
  adminPanelLogo: String,
  websiteLogo: String,
  mobileLogo: String,
  footerLogo: String,
  loginPageLogo: String,
  favicon: String,

  lightLogo: String,
  darkLogo: String,
  transparentLogo: String,

  businessName: { type: String, default: 'Shine Magics' },
  brandName: { type: String, default: 'Shine Magics' },
  tagline: String,
  shortBrandDescription: String,
  fullBrandDescription: String,

  primaryColor: { type: String, default: '#000000' },
  secondaryColor: { type: String, default: '#2E1A47' },
  accentColor: { type: String, default: '#D4AF37' }
}, { timestamps: true });

module.exports = mongoose.model('Branding', brandingSchema);
