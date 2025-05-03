const User = require('../models/userModal');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const bcrypt = require('bcrypt');
require('dotenv').config()
const uploadOnCloudinary = require("../utils/cloudinary")

// Utility to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

exports.updateUserProfile = async (req, res) => {
  try {
    // Get user id from auth middleware
    const userId = req.user.id;

    // Fields that are allowed to be updated
    const allowedUpdates = [
      'fullName',
      'displayName',
      'profilePicture',
      'languages',
      'gender',
      'phoneNumber',
      'aboutYou',
      // Add notification preferences fields
      'NewListingNotification',
      'MessagesNotifications',
      'RemainderNotifications',
      'SoldOutNotifications'
    ];

    // Process profile picture if it exists
    let profilePictureUrl = undefined;

    // Check if we have a profile picture file in the request
    if (req.file) {
      console.log("Processing profile picture upload:", req.file.path);

      try {
        // Upload to Cloudinary
        const result = await uploadOnCloudinary(req.file.path);
        console.log(result)

        if (result && result.secure_url) {
          console.log("Profile picture uploaded to Cloudinary:", result.secure_url);
          profilePictureUrl = result.secure_url;
          console.log(`Profile Picture URI : ${profilePictureUrl}`)
        } else {
          console.log("Failed to upload profile picture to Cloudinary");
        }
      } catch (uploadError) {
        console.error("Error uploading to Cloudinary:", uploadError);
      }
    }

    // Filter out fields that aren't allowed to be updated
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    // Add profile picture URL if we have one
    if (profilePictureUrl) {
      updates.profilePicture = profilePictureUrl;
    }

    // If no valid fields to update
    if (Object.keys(updates).length === 0 && !profilePictureUrl) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    // Update the user in the database
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true } // Return updated user and run schema validators
    ).select('-password'); // Don't return the password

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Register a new user
exports.register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already in use' });
    }

    // Create new user
    const newUser = new User({
      email,
      password, // Will be hashed via pre-save hook
      fullName,
      accountActivity: true,
      listingActivity: true,
      messages: true
    });

    await newUser.save();

    // Generate JWT
    const token = generateToken(newUser);

    // Return user info & token
    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        fullName: newUser.fullName,
        profilePicture: newUser.profilePicture
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Login with email/password
exports.login = (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: info.message });
    }

    // Generate JWT
    const token = generateToken(user);

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        profilePicture: user.profilePicture
      }
    });
  })(req, res, next);
};

// Google auth callback
exports.googleCallback = (req, res, next) => {
  console.log('Google callback triggered');

  passport.authenticate('google', { session: false }, (err, user) => {
    console.log('Authentication result:', { error: err ? err.message : null, hasUser: !!user });

    if (err) {
      console.error('Authentication error:', err);
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
    }

    if (!user) {
      console.log('No user returned from authentication');
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
    }

    try {
      console.log('Generating token for user:', user.email);
      const token = generateToken(user);

      const redirectUrl = `${process.env.FRONTEND_URL}/home?token=${token}`;
      console.log('Redirecting to:', redirectUrl);
      return res.redirect(redirectUrl);
    } catch (tokenError) {
      console.error('Token generation error:', tokenError);
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=token_generation`);
    }
  })(req, res, next);
};


// Get user profile by ID
exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user without returning the password
    const user = await User.findById(userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return user info
    return res.json({
      success: true,
      user: {
        _id: user._id,
        fullName: user.fullName,
        profilePicture: user.profilePicture,
        gender: user.gender,
        languages: user.languages,
        aboutYou: user.aboutYou,
        // Add any other fields you want to expose
      }
    });

  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};



// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Logout - Client-side only for JWT
exports.logout = (req, res) => {
  // JWT is stateless, so we just tell the client it was successful
  res.json({ success: true, message: 'Logged out successfully' });
};


// Add these functions to your authController.js

exports.getUserWishlist = async (req, res) => {
  try {
    // Get user id from auth middleware
    const userId = req.user.id;

    // Find user and populate the wishlist properties with needed fields
    const user = await User.findById(userId)
      .populate({
        path: 'wishlist',
        model: 'RentalProperty',
        select: 'images propertyType monthlyPrice location nearestIntersection numberOfBedrooms numberOfBathrooms amenities createdAt listedBy'
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Format the wishlist items to match the expected format in frontend
    const formattedWishlist = user.wishlist.map(property => ({
      _id: property._id,
      images: property.images,
      address: property.location + (property.nearestIntersection ? ` (Near ${property.nearestIntersection})` : ''),
      price: property.monthlyPrice,
      createdAt: property.createdAt,
      title: `${property.numberOfBedrooms} Bed, ${property.numberOfBathrooms} Bath ${property.propertyType}`,
      amenities: property.amenities
    }));

    return res.json({
      success: true,
      wishlist: formattedWishlist || []
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
// Add property to wishlist
exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { propertyId } = req.body;

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: 'Property ID is required'
      });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if property already in wishlist
    if (user.hasInWishlist(propertyId)) {
      return res.status(400).json({
        success: false,
        message: 'Property already in wishlist'
      });
    }

    // Add to wishlist
    user.wishlist.push(propertyId);
    await user.save();

    return res.json({
      success: true,
      message: 'Property added to wishlist successfully'
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Remove property from wishlist
exports.removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { propertyId } = req.params;

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: 'Property ID is required'
      });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if property is in wishlist
    if (!user.hasInWishlist(propertyId)) {
      return res.status(400).json({
        success: false,
        message: 'Property not in wishlist'
      });
    }

    // Remove from wishlist
    user.wishlist = user.wishlist.filter(item => !item.equals(propertyId));
    await user.save();

    return res.json({
      success: true,
      message: 'Property removed from wishlist successfully'
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};