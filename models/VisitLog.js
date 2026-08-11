const mongoose = require('mongoose');

const visitLogSchema = new mongoose.Schema({
  path: String,
  ip: String,
  userAgent: String,
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('VisitLog', visitLogSchema);
