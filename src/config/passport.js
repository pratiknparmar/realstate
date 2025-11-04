const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const LocalStrategy = require("passport-local").Strategy;
const User = require("../models/userModal");
const bcrypt = require("bcrypt");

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
passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        console.log("Local strategy executing with email:", email);

        // Find the user by email
        const user = await User.findOne({ email });

        // If user doesn't exist
        if (!user) {
          console.log("User not found");
          return done(null, false, { message: "Incorrect email or password." });
        }

        // Check if the password is correct
        // Make sure your User model has this method or use bcrypt directly
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          console.log("Password does not match");
          return done(null, false, { message: "Incorrect email or password." });
        }

        // Update last login
        user.lastLogin = Date.now();
        await user.save();

        console.log("User authenticated successfully:", user.email);
        // Return the user
        return done(null, user);
      } catch (error) {
        console.error("Error in local strategy:", error);
        return done(error);
      }
    }
  )
);

// Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID:
        process.env.GOOGLE_CLIENT_ID ||
        "54271199628-an0aiabqg8qbmnhab27i9pjvnii4am06.apps.googleusercontent.com",
      clientSecret:
        process.env.GOOGLE_CLIENT_SECRET ||
        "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",
      callbackURL: "/api/auth/google/callback",
      proxy: true,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const googlePhoto = profile.photos?.[0]?.value;

        console.log("Google strategy executing for:", email);
        console.log(googlePhoto);

        let user = await User.findOne({ email });

        if (user) {
          // ✅ Update profile picture only if missing or outdated
          if (
            user.profilePicture === "/icons/personaldetailplaceholder.svg" &&
            profile.photos?.[0]?.value
          ) {
            user.profilePicture = profile.photos[0].value;
          }

          user.lastLogin = Date.now();
          await user.save();

          console.log("Existing user found and updated");
          console.log(user);
          return done(null, user); // ✅ always return here
        }

        // ✅ Create new user if not exists
        const newUser = new User({
          email,
          fullName: profile.displayName,
          password: await bcrypt.hash(Math.random().toString(36).slice(-8), 10),
          profilePicture: googlePhoto,
          accountActivity: true,
          listingActivity: true,
          messages: true,
        });

        await newUser.save();
        console.log("New user created successfully");
        return done(null, newUser);
      } catch (error) {
        console.error("Error in Google strategy:", error);
        return done(error, null);
      }
    }
  )
);

passport.use(
  new FacebookStrategy(
    {
      clientID: process.env.FACEBOOK_APP_ID,
      clientSecret: process.env.FACEBOOK_APP_SECRET,
      // Using an absolute path is recommended for the callbackURL
      callbackURL: "/api/auth/facebook/callback",
      profileFields: ["id", "displayName", "emails", "picture.type(large)"],
      proxy: true,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // The profile may not always have an email, handle this case if necessary
        if (!profile.emails || !profile.emails[0] || !profile.emails[0].value) {
          return done(
            new Error("Facebook profile did not return an email."),
            null
          );
        }

        const userEmail = profile.emails[0].value;
        console.log("Facebook strategy executing with email:", userEmail);

        // 1. Check if user already exists in your database
        let user = await User.findOne({ email: userEmail });

        if (user) {
          // 2a. If user exists, update their last login and save
          user.lastLogin = Date.now();
          await user.save();
          console.log("Existing user found and updated:", user.email);
          return done(null, user);
        }

        // 2b. If user does not exist, create a new one
        const newUser = new User({
          email: userEmail,
          fullName: profile.displayName,
          // Generate a random password since OAuth users don't have one
          password: await bcrypt.hash(Math.random().toString(36).slice(-8), 10),
          profilePicture: profile.photos[0].value || "default-profile.jpg",
          // Set default notification preferences or other fields
          accountActivity: true,
          listingActivity: true,
          messages: true,
        });

        await newUser.save();
        console.log(
          "New user created successfully from Facebook profile:",
          newUser.email
        );
        return done(null, newUser);
      } catch (error) {
        console.error("Error in Facebook strategy:", error);
        return done(error, null);
      }
    }
  )
);

module.exports = passport;
