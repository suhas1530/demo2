const express = require('express');
const Enquiry = require('../models/Enquiry');
const crudFactory = require('../utils/crudFactory');
const { protect } = require('../middleware/auth');
const makeUploader = require('../middleware/upload');

const router = express.Router();
const docUploader = makeUploader('documents');

router.use('/', crudFactory(Enquiry, {
  searchableFields: ['customerName', 'phone', 'whatsapp', 'email', 'enquiryId', 'eventType', 'city'],
  exportColumns: [
    { header: 'Enquiry ID', key: 'enquiryId' },
    { header: 'Customer', key: 'customerName' },
    { header: 'Phone', key: 'phone' },
    { header: 'Event Type', key: 'eventType' },
    { header: 'Event Date', key: 'eventDate' },
    { header: 'Status', key: 'enquiryStatus' },
    { header: 'Booking Status', key: 'bookingStatus' },
    { header: 'Payment Status', key: 'paymentStatus' },
    { header: 'Quoted Price', key: 'quotedPrice' }
  ]
}));

// Public: create enquiry (used by website booking form)
router.post('/public/create', async (req, res) => {
  try {
    const enquiry = await Enquiry.create({ ...req.body, enquirySource: req.body.enquirySource || 'Website' });
    res.status(201).json({ success: true, message: 'Thank you for contacting Shine Magics. Our team will contact you shortly.', data: { enquiryId: enquiry.enquiryId } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Add follow-up note
router.post('/:id/followup', protect, async (req, res) => {
  const { note, by } = req.body;
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) return res.status(404).json({ success: false, message: 'Not found' });
  enquiry.followUps.push({ note, by: by || req.admin?.name, date: new Date() });
  enquiry.lastContactedDate = new Date();
  await enquiry.save();
  res.json({ success: true, data: enquiry });
});

// Change status
router.put('/:id/status', protect, async (req, res) => {
  const { enquiryStatus, bookingStatus } = req.body;
  const update = {};
  if (enquiryStatus) update.enquiryStatus = enquiryStatus;
  if (bookingStatus) update.bookingStatus = bookingStatus;
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, update, { new: true });
  res.json({ success: true, data: enquiry });
});

// Upload document to an enquiry
router.post('/:id/documents', protect, docUploader.single('file'), async (req, res) => {
  const { field } = req.body; // e.g. quotation, paymentReceipt, venuePhoto...
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  const url = `/uploads/documents/${req.file.filename}`;
  const update = {};
  if (field && field !== 'other') {
    update[`documents.${field}`] = url;
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, update, { new: true });
    return res.json({ success: true, data: enquiry });
  }
  const enquiry = await Enquiry.findById(req.params.id);
  enquiry.documents.other.push(url);
  await enquiry.save();
  res.json({ success: true, data: enquiry });
});

module.exports = router;
