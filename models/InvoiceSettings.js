const mongoose = require('mongoose');

const invoiceSettingsSchema = new mongoose.Schema({
  invoiceEnabled: { type: Boolean, default: true },
  invoicePrefix: { type: String, default: 'SM-INV-' },
  startingInvoiceNumber: { type: Number, default: 1001 },
  currentInvoiceNumber: { type: Number, default: 1000 },
  invoiceNumberFormat: { type: String, default: '{PREFIX}{NUMBER}' },
  invoiceLogo: String,
  invoiceBusinessName: { type: String, default: 'Shine Magics' },
  invoiceDescription: String,

  businessAddress: String,
  phone: String,
  whatsapp: String,
  email: String,
  website: String,
  gstNumber: String,
  panNumber: String,

  invoiceHeader: String,
  invoiceFooter: String,
  invoiceTitle: { type: String, default: 'Invoice' },
  invoiceNotes: String,
  termsAndConditions: String
}, { timestamps: true });

module.exports = mongoose.model('InvoiceSettings', invoiceSettingsSchema);
