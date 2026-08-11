const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED = /jpeg|jpg|png|gif|webp|mp4|mov|avi|mkv|webm|pdf|doc|docx/;

const makeUploader = (subfolder) => {
  const dir = path.join(__dirname, '..', 'uploads', subfolder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, unique + path.extname(file.originalname).toLowerCase());
    }
  });

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    if (ALLOWED.test(ext)) return cb(null, true);
    cb(new Error('Unsupported file type: ' + ext));
  };

  return multer({ storage, fileFilter, limits: { fileSize: 100 * 1024 * 1024 } });
};

module.exports = makeUploader;
