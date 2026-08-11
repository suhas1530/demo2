const express = require('express');
const Testimonial = require('../models/Testimonial');
const crudFactory = require('../utils/crudFactory');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use('/', crudFactory(Testimonial, {
  searchableFields: ['customerName', 'review', 'eventType'],
  exportColumns: [
    { header: 'Customer', key: 'customerName' },
    { header: 'Rating', key: 'rating' },
    { header: 'Status', key: 'status' },
    { header: 'Source', key: 'source' },
    { header: 'Created', key: 'createdAt' }
  ]
}));

router.put('/:id/approve', protect, async (req, res) => {
  const t = await Testimonial.findByIdAndUpdate(req.params.id, { status: 'Approved' }, { new: true });
  res.json({ success: true, data: t });
});

router.put('/:id/reject', protect, async (req, res) => {
  const t = await Testimonial.findByIdAndUpdate(req.params.id, { status: 'Rejected' }, { new: true });
  res.json({ success: true, data: t });
});

module.exports = router;
