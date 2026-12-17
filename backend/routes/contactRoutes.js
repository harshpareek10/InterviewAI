const express = require('express');
const contactController = require('../controllers/contactController');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/config', contactController.getContactConfig);
router.post('/', optionalAuth, contactController.submitContactForm);

module.exports = router;
