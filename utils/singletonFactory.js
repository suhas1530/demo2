const express = require('express');
const { protect } = require('../middleware/auth');

// For settings-style documents where there is exactly one record (Contact, Branding, Footer, Invoice Settings)
function singletonFactory(model) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      let doc = await model.findOne();
      if (!doc) doc = await model.create({});
      res.json({ success: true, data: doc });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  router.put('/', protect, async (req, res) => {
    try {
      let doc = await model.findOne();
      if (!doc) doc = new model();
      Object.assign(doc, req.body);
      await doc.save();
      res.json({ success: true, data: doc });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  });

  return router;
}

module.exports = singletonFactory;
