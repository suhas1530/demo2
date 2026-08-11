const express = require('express');
const makeUploader = require('../middleware/upload');
const { protect } = require('../middleware/auth');

const router = express.Router();

const FOLDERS = ['services', 'gallery', 'events', 'testimonials', 'branding', 'blogs', 'invoices', 'documents', 'broadcasts', 'offers', 'announcements', 'home', 'contact'];

FOLDERS.forEach((folder) => {
  const uploader = makeUploader(folder);

  router.post(`/${folder}`, protect, uploader.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    res.json({ success: true, url: `/uploads/${folder}/${req.file.filename}` });
  });

  router.post(`/${folder}/multiple`, protect, uploader.array('files', 20), (req, res) => {
    if (!req.files || !req.files.length) return res.status(400).json({ success: false, message: 'No files uploaded' });
    res.json({ success: true, urls: req.files.map((f) => `/uploads/${folder}/${f.filename}`) });
  });
});

module.exports = router;
