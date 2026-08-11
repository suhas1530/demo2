const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  image: String,
  type: String,
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  startDate: Date,
  endDate: Date,
  displayLocation: [String],
  showOnHomepage: { type: Boolean, default: false },
  showOnHeader: { type: Boolean, default: true },
  showAsPopup: { type: Boolean, default: false },
  showInFooter: { type: Boolean, default: false },
  status: { type: String, enum: ['Draft', 'Scheduled', 'Published', 'Expired', 'Disabled'], default: 'Published' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Announcement', announcementSchema);
