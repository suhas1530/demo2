const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema({
  note: String,
  date: { type: Date, default: Date.now },
  by: String
}, { _id: false });

const enquirySchema = new mongoose.Schema({
  enquiryId: { type: String, unique: true },

  // Customer Details
  customerName: { type: String, required: true },
  companyName: String,
  phone: { type: String, required: true },
  whatsapp: String,
  email: String,
  alternateContact: String,
  preferredContactMethod: { type: String, enum: ['Phone', 'WhatsApp', 'Email'], default: 'Phone' },

  // Event Details
  eventType: String,
  eventName: String,
  eventDate: Date,
  eventStartTime: String,
  eventEndTime: String,
  eventDuration: String,
  expectedGuests: Number,
  ageGroup: String,
  eventPurpose: String,
  eventTheme: String,
  indoorOutdoor: String,

  // Location
  venueName: String,
  fullAddress: String,
  area: String,
  city: String,
  state: String,
  pincode: String,
  landmark: String,
  googleMapsLocation: String,
  venueContactPerson: String,
  venueContactNumber: String,

  // Requirement
  message: String,
  eventRequirements: String,
  requiredServices: [String],
  preferredPerformanceType: String,
  specialRequirements: String,
  customerExpectations: String,
  additionalServicesRequired: [String],
  equipmentRequirements: String,
  specialInstructions: String,

  // Budget & Pricing
  customerBudget: Number,
  estimatedPrice: Number,
  quotedPrice: Number,
  finalPrice: Number,
  discount: Number,
  advanceAmount: Number,
  advancePaid: { type: Boolean, default: false },
  balanceAmount: Number,
  paymentStatus: { type: String, enum: ['Not Paid', 'Partially Paid', 'Fully Paid'], default: 'Not Paid' },
  paymentMethod: String,
  paymentDueDate: Date,

  // Service / Package
  selectedService: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  selectedPackage: String,
  packagePrice: Number,
  packageDuration: String,
  numberOfPerformers: Number,
  additionalServices: [String],
  customPackage: { type: Boolean, default: false },
  customPackageDetails: String,

  // Communication
  enquirySource: { type: String, enum: ['Website', 'WhatsApp', 'Instagram', 'Facebook', 'Google', 'Google Business', 'Phone Call', 'Referral', 'Walk-in', 'Advertisement', 'Other'], default: 'Website' },
  enquiryDate: { type: Date, default: Date.now },
  preferredContactDate: Date,
  preferredContactTime: String,
  lastContactedDate: Date,
  nextFollowupDate: Date,
  followUps: [followUpSchema],
  assignedTo: String,
  customerResponse: String,

  // Status
  enquiryStatus: { type: String, enum: ['New', 'Contacted', 'Follow-up Required', 'Quotation Sent', 'Negotiation', 'Confirmed', 'Completed', 'Cancelled'], default: 'New' },
  bookingStatus: { type: String, enum: ['Enquiry', 'Quotation Sent', 'Booking Pending', 'Booking Confirmed', 'Advance Paid', 'Fully Paid', 'Event Completed', 'Cancelled'], default: 'Enquiry' },

  // Payment info (duplicated block per spec)
  paymentRequired: { type: Boolean, default: true },
  advanceRequired: { type: Boolean, default: false },
  totalAmount: Number,
  transactionRef: String,
  paymentDate: Date,
  paymentNotes: String,

  // Documents
  documents: {
    requirementDoc: String,
    eventInvitation: String,
    venuePhoto: String,
    referenceImage: String,
    quotation: String,
    paymentReceipt: String,
    other: [String]
  },

  // Admin notes (internal)
  adminNotes: String,
  followUpNotes: String,
  customerPreferences: String,
  importantInstructions: String,
  teamNotes: String,

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

enquirySchema.pre('save', async function (next) {
  if (!this.enquiryId) {
    const count = await mongoose.model('Enquiry').countDocuments();
    this.enquiryId = 'ENQ' + String(count + 1001);
  }
  next();
});

module.exports = mongoose.model('Enquiry', enquirySchema);
