const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.post('/forgot-password', authController.forgotPassword);

router.get('/me', protect, authController.getMe);
router.get('/oauth/status', authController.getOAuthStatus);

router.post('/google', authController.googleAuthPost);
router.get('/google/start', authController.googleOAuthStart);
router.get('/google/callback', authController.googleOAuthCallback);

router.post('/github', authController.githubAuthPost);
router.get('/github/start', authController.githubOAuthStart);
router.get('/github/callback', authController.githubOAuthCallback);

module.exports = router;
