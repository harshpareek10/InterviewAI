const multer = require('multer');
const path = require('path');
const AppError = require('../utils/AppError');

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

function pdfFileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (ext !== '.pdf' || (mime !== 'application/pdf' && mime !== 'application/x-pdf')) {
    return cb(new AppError('Only PDF files (.pdf) are allowed for resume analysis.', 400), false);
  }
  return cb(null, true);
}

const uploadResume = multer({
  storage,
  limits: {
    fileSize: MAX_RESUME_SIZE_BYTES,
    files: 1,
  },
  fileFilter: pdfFileFilter,
});

module.exports = {
  uploadResume,
  MAX_RESUME_SIZE_BYTES,
};
