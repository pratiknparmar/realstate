const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Register new user
router.post('/register', authController.register);

// Login with email and password
router.post('/login', authController.login);

// Google OAuth routes
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false
  })
);

// Google OAuth callback
router.get(
  '/google/callback',
  authController.googleCallback
);

// Get current user (protected route)
router.get(
  '/get-details',
  authMiddleware,
  authController.getCurrentUser
);

router.put(
  '/update-profile',
  authMiddleware,
  authController.updateUserProfile
);

// Logout (client-side for JWT)
router.post('/logout', authController.logout);



module.exports = router;