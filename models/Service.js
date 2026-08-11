const mongoose = require('mongoose');
const slugify = require('slugify');

const packageSchema = new mongoose.Schema({
  packageName: String,
  packageType: String,
  packagePrice: Number,
  packageDuration: String,
  packageDescription: String,
  packageFeatures: [String],
  packageBenefits: [String],
  packageInclusions: [String],
  packageExclusions: [String],
  numberOfPerformers: Number,
  performanceDuration: String,
  guestCapacity: String,
  additionalServices: [String],
  recommendedPackage: { type: Boolean, default: false },
  popularPackage: { type: Boolean, default: false },
  status: { type: String, enum: ['Active', 'Inactive', 'Draft'], default: 'Active' }
}, { timestamps: true });

const serviceSchema = new mongoose.Schema({
  // Core
  serviceName: { type: String, required: true },
  slug: { type: String, unique: true },
  serviceCategory: String,
  shortDescription: String,
  detailedDescription: String,
  serviceHighlights: [String],
  keyFeatures: [String],
  benefits: [String],
  whatWeProvide: [String],
  whatIsIncluded: [String],
  whatIsNotIncluded: [String],
  suitableFor: [String],
  eventTypes: [String],
  ageGroup: String,
  eventDuration: String,
  performanceDuration: String,
  numberOfPerformers: Number,
  teamSize: Number,
  indoorOutdoor: { type: String, enum: ['Indoor', 'Outdoor', 'Both'], default: 'Both' },
  serviceArea: String,
  guestCapacity: String,

  // Pricing
  startingPrice: Number,
  maximumPrice: Number,
  pricingType: String,
  packageAvailable: { type: Boolean, default: false },
  customPricingAvailable: { type: Boolean, default: false },
  bookingAdvanceAmount: Number,
  cancellationPolicy: String,
  bookingTerms: String,

  // Media
  mainImage: String,
  thumbnail: String,
  additionalPhotos: [String],
  video: String,
  youtubeLink: String,
  icon: String,

  // Visibility
  featured: { type: Boolean, default: false },
  popular: { type: Boolean, default: false },
  showOnHomepage: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Inactive', 'Draft', 'Published'], default: 'Draft' },

  // SEO
  seoTitle: String,
  seoDescription: String,
  seoKeywords: [String],
  focusKeyword: String,
  searchKeywords: [String],
  imageAltText: String,
  socialTitle: String,
  socialDescription: String,
  socialImage: String,

  packages: [packageSchema],

  isDeleted: { type: Boolean, default: false },
  deletedAt: Date
}, { timestamps: true });

serviceSchema.pre('validate', function (next) {
  if (this.serviceName && (!this.slug || this.isModified('serviceName'))) {
    this.slug = slugify(this.serviceName, { lower: true, strict: true }) + '-' + Math.random().toString(36).slice(2, 7);
  }
  next();
});

module.exports = mongoose.model('Service', serviceSchema);
