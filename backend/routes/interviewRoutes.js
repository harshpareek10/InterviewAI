const express = require('express');
const interviewController = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/categories', interviewController.getCategories);
router.post('/start-session', interviewController.startSession);
router.get('/session/:id', interviewController.getSessionDetails);
router.post('/session/:id/complete', interviewController.completeSession);
router.get('/question/:id', interviewController.getQuestionById);
router.post('/submit-answer', interviewController.submitAnswer);
router.get('/history', interviewController.getHistory);

module.exports = router;
