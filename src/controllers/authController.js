const User = require('../models/userModal');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const bcrypt = require('bcrypt');
require('dotenv').config()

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
      'accountActivity',
      'listingActivity',
      'messages',
      'phoneNumber'
    ];
    
    // Filter out fields that aren't allowed to be updated
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });
    
    // If no valid fields to update
    if (Object.keys(updates).length === 0) {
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