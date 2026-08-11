const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  serviceName: String,
  packageName: String,
  description: String,
  quantity: { type: Number, default: 1 },
  price: Number,
  discount: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  subtotal: Number
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  enquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Enquiry' },

  customerName: String,
  companyName: String,
  phone: String,
  whatsapp: String,
  email: String,
  billingAddress: String,

  eventName: String,
  eventType: String,
  eventDate: Date,
  eventVenue: String,
  eventLocation: String,

  items: [invoiceItemSchema],
  totalAmount: Number,
  advancePaid: { type: Number, default: 0 },
  balanceAmount: Number,
  finalAmount: Number,

  paymentStatus: { type: String, enum: ['Not Paid', 'Partially Paid', 'Paid'], default: 'Not Paid' },
  paymentMethod: String,
  paymentDate: Date,
  transactionRef: String,

  notes: String,
  termsAndConditions: String,

  status: { type: String, enum: ['Draft', 'Generated', 'Sent', 'Partially Paid', 'Paid', 'Cancelled'], default: 'Draft' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
