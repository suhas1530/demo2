const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema({
  title: String,
  shortDescription: String,
  description: String,
  keyHighlights: [String],
  mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
  fileUrl: { type: String, required: true },
  eventType: { type: String, required: true }, // free text - existing or new
  layoutStyle: { type: String, enum: ['Slideshow', 'Grid', 'Flex'], default: 'Grid' },
  displayOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Inactive', 'Draft', 'Published'], default: 'Published' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Gallery', gallerySchema);
