const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { upload } = require("../middleware/multer")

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


router.get(
  '/profile-details/:userId',
  authMiddleware, // Protect this route
  authController.getUserById
);


// Google OAuth callback
router.get(
  '/google/callback',
  authController.googleCallback
);

router.get(
  '/facebook',
  passport.authenticate('facebook', {
    scope: ['email', 'public_profile'],
    session: false
  })
);

router.get(
  '/facebook/callback',
  authController.facebookCallback
);

// Get current user (protected route)
router.get(
  '/get-details',
  authMiddleware,
  authController.getCurrentUser
);

router.delete(
  '/delete-user',
  authMiddleware,
  authController.deleteUser
)


router.get(
  '/wishlist',
  authMiddleware,
  authController.getUserWishlist
);

// Add property to wishlist
router.post(
  '/wishlist',
  authMiddleware,
  authController.addToWishlist
);

// Remove property from wishlist
router.delete(
  '/wishlist/:propertyId',
  authMiddleware,
  authController.removeFromWishlist
);


router.put(
  '/update-profile',
  authMiddleware,
  upload.single("profilePicture"),
  authController.updateUserProfile
);

// Logout (client-side for JWT)
router.post('/logout', authController.logout);

// Password reset routes
router.post('/forgot-password', authController.forgotPassword);
router.get('/reset-password/:token', authController.verifyResetToken); // For verifying the token in the link
router.post('/reset-password', authController.resetPassword);



module.exports = router;