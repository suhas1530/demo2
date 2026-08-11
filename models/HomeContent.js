const mongoose = require('mongoose');

// Tab 1: Home Slider (multiple entries)
const sliderSchema = new mongoose.Schema({
  mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
  mediaUrl: { type: String, required: true },
  heading: String,
  subHeading: String,
  description: String,
  ctaText: String,
  ctaLink: String,
  displayOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

// Tab 2: About Us (singleton)
const aboutUsSchema = new mongoose.Schema({
  heading: String,
  description: String,
  media: [{ url: String, type: { type: String, enum: ['image', 'video'], default: 'image' } }],
  mediaPosition: { type: String, enum: ['Left', 'Right', 'Top', 'Bottom'], default: 'Left' },
  experienceYears: Number,
  eventsCompleted: Number,
  happyCustomers: Number,
  citiesServed: Number,
  mission: String,
  vision: String,
  status: { type: String, enum: ['Draft', 'Published'], default: 'Published' }
}, { timestamps: true });

// Tab 3: Homepage Services block (singleton content, not the services list itself)
const homeServicesBlockSchema = new mongoose.Schema({
  heading: String,
  subHeading: String,
  description: String,
  media: [{ url: String, type: { type: String, enum: ['image', 'video'], default: 'image' } }],
  mediaPosition: { type: String, enum: ['Left', 'Right', 'Top', 'Bottom'], default: 'Right' },
  status: { type: String, enum: ['Draft', 'Published'], default: 'Published' }
}, { timestamps: true });

// Hero section content (used by Home Page 4.4)
const heroSchema = new mongoose.Schema({
  heading: String,
  subHeading: String,
  description: String,
  backgroundImage: String,
  promotionalVideo: String,
  ctaText: String,
  ctaLink: String,
  bookNowText: { type: String, default: 'Book Now' },
  whatsappText: { type: String, default: 'WhatsApp Us' }
}, { timestamps: true });

module.exports = {
  Slider: mongoose.model('Slider', sliderSchema),
  AboutUs: mongoose.model('AboutUs', aboutUsSchema),
  HomeServicesBlock: mongoose.model('HomeServicesBlock', homeServicesBlockSchema),
  Hero: mongoose.model('Hero', heroSchema)
};
