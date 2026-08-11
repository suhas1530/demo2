const mongoose = require('mongoose');
const slugify = require('slugify');

const blogSchema = new mongoose.Schema({
  heading: { type: String, required: true },
  slug: { type: String, unique: true },
  subHeading: String,
  description: String,
  shortKeyHighlights: [String],
  images: [String],
  videos: [String],
  readMoreText: { type: String, default: 'Read More' },
  readMoreLink: String,
  customFields: [{ label: String, value: String }],
  displayOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' },
  seoTitle: String,
  seoDescription: String,
  seoKeywords: [String],
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

blogSchema.pre('validate', function (next) {
  if (this.heading && (!this.slug || this.isModified('heading'))) {
    this.slug = slugify(this.heading, { lower: true, strict: true }) + '-' + Math.random().toString(36).slice(2, 7);
  }
  next();
});

module.exports = mongoose.model('Blog', blogSchema);
