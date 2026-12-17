const express = require('express');
const { getPerformance } = require('../controllers/performanceController');
const { getFeedbackById } = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/performance', protect, getPerformance);
router.get('/feedback/:id', protect, getFeedbackById);

module.exports = router;
