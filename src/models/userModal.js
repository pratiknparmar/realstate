const mongoose = require('mongoose');
const { Schema } = mongoose;
const bcrypt = require('bcrypt');

const userSchema = new Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function (v) {
        return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(v);
      },
      message: props => `${props.value} is not a valid email!`
    }
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true
  },
  phoneNumber: {
    type: String,
    trim: true,
    validate: {
      validator: function (v) {
        return !v || /^\+?[1-9]\d{9,14}$/.test(v);
      },
      message: props => `${props.value} is not a valid phone number!`
    }
  },
  profilePicture: {
    type: String,
    default: '/icons/personaldetailplaceholder.svg',
  },
  wishlist: [{
    type: Schema.Types.ObjectId,
    ref: 'RentalProperty'
  }],
  listingsCreated: [{
    type: Schema.Types.ObjectId,
    ref: 'RentalProperty'
  }],
  NewListingNotification: {
    type: Boolean,
    default: true
  },
  MessagesNotifications: {
    type: Boolean,
    default: true
  },
  RemainderNotifications: {
    type: Boolean,
    default: true
  },
  SoldOutNotifications: {
    type: Boolean,
    default: true
  },
  languages: [{
    type: String,
    trim: true
  }],
  gender: {
    type: String,
    enum: {
      values: ['Male', 'Female', 'prefer-not-to-disclose', "other"],
      message: '{VALUE} is not a valid gender option'
    },
    default: 'other'
  },
  aboutYou: {
    type: String,
    trim: true,
    maxlength: [500, 'About section cannot exceed 500 characters']
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now()
  },
  createdAt: {
    type: Date,
    default: Date.now(),
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },

  // Updated fields for password reset with link
  resetPasswordToken: { 
    type: String 
  },
  resetPasswordExpires: { 
    type: Date 
  }

}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function (doc, ret) {
      delete ret.password; // Remove password from JSON output
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Virtual for user's full name
userSchema.virtual('displayName').get(function () {
  return this.fullName || 'Anonymous User';
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  // Only hash the password if it's modified (or new)
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    this.updatedAt = Date.now();
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to check if user has a specific rental in wishlist
userSchema.methods.hasInWishlist = function (rentalId) {
  return this.wishlist.some(item => item.equals(rentalId));
};

// Method to safely update user data
userSchema.methods.updateProfile = async function (updatedData) {
  // Only allow updating certain fields
  const allowedUpdates = ['fullName', 'phoneNumber', 'languages', 'gender', 'aboutYou', 'profilePicture'];

  Object.keys(updatedData).forEach(update => {
    if (allowedUpdates.includes(update)) {
      this[update] = updatedData[update];
    }
  });

  return this.save();
};

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ fullName: 1 });
userSchema.index({ isActive: 1 });

// Create and export the model
const User = mongoose.model('User', userSchema);

module.exports = User;
