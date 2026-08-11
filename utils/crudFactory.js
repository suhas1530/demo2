const express = require('express');
const { buildQuery } = require('./queryHelper');
const { exportToExcel, exportToPDF } = require('./exportUtil');
const { protect } = require('../middleware/auth');

// Creates a router with full CRUD + search/filter/sort/pagination + export
// model: mongoose model
// options: { searchableFields, softDelete, exportColumns, publicRead (bool: adds unauthenticated GET list/detail with status filter) }
function crudFactory(model, options = {}) {
  const router = express.Router();
  const { searchableFields = [], softDelete = true, exportColumns = [] } = options;

  // LIST (admin, protected)
  router.get('/', protect, async (req, res) => {
    try {
      const { query, sort, skip, limit, page } = buildQuery(req, searchableFields);
      if (softDelete) query.isDeleted = { $ne: true };
      const [items, total] = await Promise.all([
        model.find(query).sort(sort).skip(skip).limit(limit),
        model.countDocuments(query)
      ]);
      res.json({ success: true, data: items, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // EXPORT EXCEL
  router.get('/export/excel', protect, async (req, res) => {
    try {
      const { query, sort } = buildQuery(req, searchableFields);
      if (softDelete) query.isDeleted = { $ne: true };
      const items = await model.find(query).sort(sort).lean();
      await exportToExcel(res, items, exportColumns, model.modelName);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // EXPORT PDF
  router.get('/export/pdf', protect, async (req, res) => {
    try {
      const { query, sort } = buildQuery(req, searchableFields);
      if (softDelete) query.isDeleted = { $ne: true };
      const items = await model.find(query).sort(sort).lean();
      exportToPDF(res, items, exportColumns, model.modelName);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // GET ONE
  router.get('/:id', protect, async (req, res) => {
    try {
      const item = await model.findById(req.params.id);
      if (!item) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, data: item });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // CREATE
  router.post('/', protect, async (req, res) => {
    try {
      const item = await model.create(req.body);
      res.status(201).json({ success: true, data: item });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  });

  // UPDATE
  router.put('/:id', protect, async (req, res) => {
    try {
      const item = await model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, data: item });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  });

  // SOFT DELETE
  router.delete('/:id/soft', protect, async (req, res) => {
    try {
      const item = await model.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() }, { new: true });
      if (!item) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, message: 'Soft deleted', data: item });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // HARD DELETE
  router.delete('/:id', protect, async (req, res) => {
    try {
      const item = await model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, message: 'Deleted permanently' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  return router;
}

module.exports = crudFactory;
