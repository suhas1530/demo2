const express = require('express');
const Service = require('../models/Service');
const crudFactory = require('../utils/crudFactory');
const { protect } = require('../middleware/auth');

const router = express.Router();

const exportColumns = [
  { header: 'Name', key: 'serviceName' },
  { header: 'Category', key: 'serviceCategory' },
  { header: 'Starting Price', key: 'startingPrice' },
  { header: 'Status', key: 'status' },
  { header: 'Featured', key: 'featured' },
  { header: 'Created', key: 'createdAt' }
];

// mount generic CRUD first for base routes, then add package sub-routes below
router.use('/', crudFactory(Service, {
  searchableFields: ['serviceName', 'shortDescription', 'detailedDescription', 'serviceArea'],
  exportColumns
}));

// ---- Package sub-resource ----
router.post('/:serviceId/packages', protect, async (req, res) => {
  try {
    const service = await Service.findById(req.params.serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    service.packages.push(req.body);
    await service.save();
    res.status(201).json({ success: true, data: service.packages[service.packages.length - 1] });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:serviceId/packages/:packageId', protect, async (req, res) => {
  try {
    const service = await Service.findById(req.params.serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    const pkg = service.packages.id(req.params.packageId);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });
    Object.assign(pkg, req.body);
    await service.save();
    res.json({ success: true, data: pkg });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/:serviceId/packages/:packageId', protect, async (req, res) => {
  try {
    const service = await Service.findById(req.params.serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    service.packages.id(req.params.packageId).deleteOne();
    await service.save();
    res.json({ success: true, message: 'Package deleted' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
