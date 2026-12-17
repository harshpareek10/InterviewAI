const express = require('express');
const resumeController = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/upload', uploadResume.single('resume'), resumeController.uploadAndAnalyzeResume);
router.get('/result', resumeController.getResumeResults);

module.exports = router;
