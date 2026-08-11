const mongoose = require('mongoose');
const slugify = require('slugify');

const eventSchema = new mongoose.Schema({
  eventName: { type: String, required: true },
  slug: { type: String, unique: true },
  eventCategory: String,
  eventType: String,
  shortDescription: String,
  detailedDescription: String,

  eventDate: Date,
  startTime: String,
  endTime: String,
  eventDuration: String,

  venueName: String,
  fullAddress: String,
  area: String,
  city: String,
  state: String,
  pincode: String,
  landmark: String,
  googleMapsLocation: String,
  indoorOutdoor: { type: String, enum: ['Indoor', 'Outdoor', 'Both'], default: 'Indoor' },
  parkingAvailability: { type: Boolean, default: false },

  eventTheme: String,
  eventHighlights: [String],
  servicesProvided: [String],
  specialAttractions: [String],
  expectedAudience: String,
  numberOfGuests: Number,

  poster: String,
  coverImage: String,
  mainPhoto: String,
  galleryPhotos: [String],
  video: String,
  youtubeLink: String,
  instagramReel: String,

  bookingAvailable: { type: Boolean, default: false },
  ticketRequired: { type: Boolean, default: false },
  ticketPrice: Number,
  bookingLink: String,
  enquiryAvailable: { type: Boolean, default: true },
  advanceBooking: { type: Boolean, default: false },
  bookingDeadline: Date,
  maximumCapacity: Number,

  status: { type: String, enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled', 'Postponed'], default: 'Upcoming' },
  featured: { type: Boolean, default: false },
  popular: { type: Boolean, default: false },
  showOnHomepage: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },

  seoTitle: String,
  seoDescription: String,
  seoKeywords: [String],
  focusKeyword: String,
  searchKeywords: [String],
  imageAltText: String,
  socialTitle: String,
  socialDescription: String,
  socialImage: String,

  termsAndConditions: String,
  cancellationPolicy: String,
  importantNotes: String,
  adminNotes: String,

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

eventSchema.pre('validate', function (next) {
  if (this.eventName && (!this.slug || this.isModified('eventName'))) {
    this.slug = slugify(this.eventName, { lower: true, strict: true }) + '-' + Math.random().toString(36).slice(2, 7);
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
