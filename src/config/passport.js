const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/userModal');
const bcrypt = require('bcrypt');

// Serialize user for the session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from the session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Local Strategy for email/password login
passport.use(new LocalStrategy(
  { usernameField: 'email' },
  async (email, password, done) => {
    try {
      // Find the user by email
      const user = await User.findOne({ email });
      
      // If user doesn't exist
      if (!user) {
        return done(null, false, { message: 'Incorrect email or password.' });
      }
      
      // Check if the password is correct
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return done(null, false, { message: 'Incorrect email or password.' });
      }
      
      // Update last login
      user.lastLogin = Date.now();
      await user.save();
      
      // Return the user
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

// Google OAuth Strategy
passport.use(new GoogleStrategy({
    clientID: "54271199628-an0aiabqg8qbmnhab27i9pjvnii4am06.apps.googleusercontent.com",
    clientSecret: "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",
    callbackURL: "/api/auth/google/callback",
    proxy: true
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists
      let user = await User.findOne({ email: profile.emails[0].value });
      
      if (user) {
        // Update user's Google-specific info if needed
        user.lastLogin = Date.now();
        await user.save();
        return done(null, user);
      }
      
      // Create a new user if one doesn't exist
      const newUser = new User({
        email: profile.emails[0].value,
        fullName: profile.displayName,
        password: await bcrypt.hash(Math.random().toString(36).slice(-8), 10), // Generate random password
        profilePicture: profile.photos[0].value || 'default-profile.jpg',
        accountActivity: true,
        listingActivity: true,
        messages: true
      });
      
      await newUser.save();
      return done(null, newUser);
    } catch (error) {
      return done(error, null);
    }
  }
));

module.exports = passport;