const express = require('express');
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.put('/update', profileController.updateProfile);
router.put('/password', profileController.updatePassword);

module.exports = router;
