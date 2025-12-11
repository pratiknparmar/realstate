const User = require("../models/userModal");
const Chat = require("../models/chatModal");
const RentalProperty = require("../models/listingModal");
const jwt = require("jsonwebtoken");
const passport = require("passport");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
require("dotenv").config();
const uploadOnCloudinary = require("../utils/cloudinary");

// Configure nodemailer
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// ______________________________________________________________________________________

/**
 * Send forgot password link
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      // For security reasons, always return success even if user not found
      return res.status(200).json({
        success: true,
        message:
          "If your email is registered, you will receive a password reset link shortly",
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before saving for security
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Save token and expiry to user document (valid for 1 hour)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    // Prepare email
    const mailOptions = {
      from: process.env.EMAIL_FROM || "maharajamemesh@gmail.com",
      to: user.email,
      subject: "Password Reset Request",
      html: `
         <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        body {
          font-family: 'Inter', sans-serif;
          line-height: 1.6;
          color: #333333;
          margin: 0;
          padding: 0;
          background-color: #ffffff;
        }
        
        .email-container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
        }
        
        .email-header {
          background-color: #000000;
          text-align: center;
          padding: 40px 20px;
          border-radius: 12px 12px 0 0;
        }
        
        .logo-text {
          color: #ffffff;
          font-size: 24px;
          font-weight: 700;
          letter-spacing: -0.5px;
          margin: 0;
        }
        
        .email-content {
          padding: 40px 20px;
          background-color: #ffffff;
        }
        
        .email-title {
          font-size: 22px;
          font-weight: 700;
          color: #000000;
          margin-top: 0;
          margin-bottom: 24px;
          text-align: center;
          letter-spacing: -0.5px;
        }
        
        .email-message {
          color: #4F4F4F;
          font-size: 16px;
          line-height: 1.6;
          margin-bottom: 32px;
        }
        
        .button-container {
          text-align: center;
          margin: 32px 0;
        }
        
        .primary-button {
          display: inline-block;
          background-color: #000000;
          color: #ffffff !important;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          padding: 14px 32px;
          border-radius: 30px;
          transition: all 0.3s ease;
          letter-spacing: 0.1px;
        }
        
        .expiration-notice {
          font-size: 14px;
          color: #6E6E6E;
          margin: 32px 0;
          padding: 16px;
          background-color: #F9F9F9;
          border-radius: 8px;
          text-align: center;
        }
        
        .expiration-notice strong {
          font-weight: 600;
          color: #4F4F4F;
        }
        
        .alternate-link-section {
          margin: 32px 0;
          border-top: 1px solid #E0E0E0;
          padding-top: 32px;
        }
        
        .link-label {
          font-size: 14px;
          color: #6E6E6E;
          margin-bottom: 8px;
        }
        
        .actual-link {
          display: block;
          word-break: break-all;
          padding: 12px;
          background-color: #F9F9F9;
          border-radius: 8px;
          font-size: 14px;
          font-family: monospace;
          color: #2D9CDB;
          margin-top: 8px;
        }
        
        .email-footer {
          text-align: center;
          padding: 24px 20px 40px;
          background-color: #F9F9F9;
          border-radius: 0 0 12px 12px;
        }
        
        .footer-text {
          font-size: 13px;
          color: #828282;
          margin: 0;
        }
        
        .footer-links {
          margin-top: 16px;
        }
        
        .footer-link {
          color: #2D9CDB;
          text-decoration: none;
          font-size: 13px;
          margin: 0 8px;
        }
        
        .divider {
          width: 100%;
          height: 1px;
          background-color: #E0E0E0;
          margin: 32px 0;
        }
        
        @media only screen and (max-width: 600px) {
          .email-container {
            width: 100% !important;
          }
          
          .email-content {
            padding: 30px 15px;
          }
          
          .email-header {
            padding: 30px 15px;
          }
        }
        
        .icon-lock {
          font-size: 24px;
          margin-bottom: 16px;
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="email-header">
          <p class="logo-text">Find My Rentals</p>
        </div>
        
        <!-- Main Content -->
        <div class="email-content">
          <h1 class="email-title">Reset Your Password</h1>
          
          <p class="email-message">
            We received a request to reset your password. This link will take you to a secure page where you can set a new password for your account.
          </p>
          
          <!-- Reset Button -->
          <div class="button-container">
            <a href="${resetUrl}" class="primary-button">Reset Password</a>
          </div>
          
          <!-- Expiration Notice -->
          <div class="expiration-notice">
            <div class="icon-lock">🔒</div>
            <strong>Security Notice:</strong> This link will expire in 1 hour for your security.
            <br>
            If you didn't request this password reset, you can safely ignore this email.
          </div>
          
          <!-- Alternative Link Section -->
          <div class="alternate-link-section">
            <p class="link-label">If the button doesn't work, copy and paste this link into your browser:</p>
            <div class="actual-link">${resetUrl}</div>
          </div>
          
          <div class="divider"></div>
          
          <p class="email-message" style="font-size: 14px; color: #6E6E6E;">
            If you have any questions or need assistance, please contact our support team.
          </p>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
          <p class="footer-text">© ${new Date().getFullYear()} Your Brand. All rights reserved.</p>
          
          <div class="footer-links">
            <a href="#" class="footer-link">Help Center</a>
            <a href="#" class="footer-link">Privacy Policy</a>
            <a href="#" class="footer-link">Terms of Service</a>
          </div>
        </div>
      </div>
    </body>
    </html>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    res.status(200).json({
      success: true,
      message: "Password reset link has been sent to your email",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error processing your request" });
  }
};

/**
 * Verify reset token when user clicks on the link
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.verifyResetToken = async (req, res) => {
  try {
    const { token } = req.params;

    // Hash the token from the URL
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find user with valid token and not expired
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or has expired",
      });
    }

    // If token is valid, redirect to reset password page
    // This is typically handled on the frontend, but we can confirm token validity
    res.status(200).json({
      success: true,
      message: "Token is valid",
      email: user.email, // Optionally return the email for display
    });
  } catch (error) {
    console.error("Verify reset token error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error processing your request" });
  }
};

/**
 * Reset password with token
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Validate input
    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required",
      });
    }

    // Hash the token to find the user
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find user with valid token and not expired
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or has expired",
      });
    }

    // Update password
    user.password = password; // Assuming you hash passwords in a pre-save hook

    // Clear reset fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error processing your request" });
  }
};

// _______________________________________________________________________________________

// Utility to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

exports.updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // ✅ Allowed fields to update
    const allowedUpdates = [
      "fullName",
      "displayName",
      "profilePicture",
      "languages",
      "gender",
      "phoneNumber",
      "aboutYou",
      "NewListingNotification",
      "MessagesNotifications",
      "RemainderNotifications",
      "SoldOutNotifications",
      "password", // ✅ add password here
    ];

    let profilePictureUrl;

    // ✅ Handle profile picture upload
    if (req.file) {
      try {
        const result = await uploadOnCloudinary(req.file.path);
        if (result?.secure_url) {
          profilePictureUrl = result.secure_url;
        }
      } catch (uploadError) {
        console.error("Error uploading to Cloudinary:", uploadError);
      }
    }

    const updates = {};

    // ✅ Process other allowed fields
    for (const key of Object.keys(req.body)) {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    }

    // ✅ If password is being updated, hash it
    if (updates.password) {
      if (updates.password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters long",
        });
      }

      updates.password = await bcrypt.hash(updates.password, 10);
    }

    // ✅ Add uploaded picture
    if (profilePictureUrl) {
      updates.profilePicture = profilePictureUrl;
    }

    // ✅ If nothing to update
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    // ✅ Update user safely
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      message: updates.password
        ? "Password updated successfully"
        : "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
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
      return res
        .status(400)
        .json({ success: false, message: "Email already in use" });
    }

    // Create new user
    const newUser = new User({
      email,
      password, // Will be hashed via pre-save hook
      fullName,
      accountActivity: true,
      listingActivity: true,
      messages: true,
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
        profilePicture: newUser.profilePicture,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// Login with email/password
exports.login = (req, res, next) => {
  passport.authenticate("local", { session: false }, (err, user, info) => {
    if (err) {
      return res
        .status(500)
        .json({ success: false, message: "Server error", error: err.message });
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
        profilePicture: user.profilePicture,
      },
    });
  })(req, res, next);
};

// Google auth callback
exports.googleCallback = (req, res, next) => {
  console.log("Google callback triggered");

  passport.authenticate("google", { session: false }, (err, user) => {
    console.log("Authentication result:", {
      error: err ? err.message : null,
      hasUser: !!user,
    });

    if (err) {
      console.error("Authentication error:", err);
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=server_error`
      );
    }

    if (!user) {
      console.log("No user returned from authentication");
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=auth_failed`
      );
    }

    try {
      console.log("Generating token for user:", user.email);
      const token = generateToken(user);

      const redirectUrl = `${process.env.FRONTEND_URL}/home?token=${token}`;
      console.log("Redirecting to:", redirectUrl);
      return res.redirect(redirectUrl);
    } catch (tokenError) {
      console.error("Token generation error:", tokenError);
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=token_generation`
      );
    }
  })(req, res, next);
};

// Add this function alongside your googleCallback function in authController.js

// Facebook auth callback
exports.facebookCallback = (req, res, next) => {
  console.log("Facebook callback triggered");

  passport.authenticate("facebook", { session: false }, (err, user) => {
    console.log("Authentication result:", {
      error: err ? err.message : null,
      hasUser: !!user,
    });

    if (err) {
      console.error("Facebook authentication error:", err);
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=server_error`
      );
    }

    if (!user) {
      console.log("No user returned from Facebook authentication");
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=auth_failed`
      );
    }

    try {
      console.log("Generating token for Facebook user:", user.email);
      const token = generateToken(user); // Use your existing token generator

      const redirectUrl = `${process.env.FRONTEND_URL}/home?token=${token}`;
      console.log("Redirecting to:", redirectUrl);
      return res.redirect(redirectUrl);
    } catch (tokenError) {
      console.error("Token generation error:", tokenError);
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=token_generation`
      );
    }
  })(req, res, next);
};

// Get user profile by ID
exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user without returning the password
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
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
      },
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1️⃣ Delete all rental properties created by the user
    await RentalProperty.deleteMany({ listedBy: userId });

    // 2️⃣ Delete all chats where the user participated
    await Chat.deleteMany({ users: userId });

    // 3️⃣ Remove wishlist references from all users (cleanup)
    await User.updateMany(
      { wishlist: userId },
      { $pull: { wishlist: userId } }
    );

    // 4️⃣ Delete the user
    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      message: "User, chats, and listings deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Logout - Client-side only for JWT
exports.logout = (req, res) => {
  // JWT is stateless, so we just tell the client it was successful
  res.json({ success: true, message: "Logged out successfully" });
};

// Add these functions to your authController.js

exports.getUserWishlist = async (req, res) => {
  try {
    // Get user id from auth middleware
    const userId = req.user.id;

    // Find user and populate the wishlist properties with needed fields
    const user = await User.findById(userId).populate({
      path: "wishlist",
      model: "RentalProperty",
      select:
        "images propertyType monthlyPrice location nearestIntersection numberOfBedrooms numberOfBathrooms amenities createdAt listedBy",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Format the wishlist items to match the expected format in frontend
    const formattedWishlist = user.wishlist.map((property) => ({
      _id: property._id,
      images: property.images,
      address:
        property.location +
        (property.nearestIntersection
          ? ` (Near ${property.nearestIntersection})`
          : ""),
      price: property.monthlyPrice,
      createdAt: property.createdAt,
      title: `${property.numberOfBedrooms} Bed, ${property.numberOfBathrooms} Bath ${property.propertyType}`,
      amenities: property.amenities,
    }));

    return res.json({
      success: true,
      wishlist: formattedWishlist || [],
    });
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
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
        message: "Property ID is required",
      });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if property already in wishlist
    if (user.hasInWishlist(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Property already in wishlist",
      });
    }

    // Add to wishlist
    user.wishlist.push(propertyId);
    await user.save();

    return res.json({
      success: true,
      message: "Property added to wishlist successfully",
    });
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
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
        message: "Property ID is required",
      });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if property is in wishlist
    if (!user.hasInWishlist(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Property not in wishlist",
      });
    }

    // Remove from wishlist
    user.wishlist = user.wishlist.filter((item) => !item.equals(propertyId));
    await user.save();

    return res.json({
      success: true,
      message: "Property removed from wishlist successfully",
    });
  } catch (error) {
    console.error("Error removing from wishlist:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
