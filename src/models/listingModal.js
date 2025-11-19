const mongoose = require("mongoose");
const { Schema } = mongoose;

// Define the rental property schema
const rentalPropertySchema = new Schema(
  {
    listedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    images: [
      {
        type: String,
        validate: {
          validator: function (v) {
            return /^(http|https):\/\/[^ "]+$/.test(v);
          },
          message: (props) => `${props.value} is not a valid image URL!`,
        },
      },
    ],
    propertyType: {
      type: String,
      enum: {
        values: [
          "Private room in Apartment",
          "Private room in House",
          "Apartment / Condo",
          "House / Townhouse",
          "Shared Room in House",
          "Shared Room in Apartment",
          "Basement",
        ],
        message: "{VALUE} is not a valid property type",
      },
      required: [true, "Property type is required"],
    },
    monthlyPrice: {
      type: Number,
      required: [true, "Monthly price is required"],
      min: [0, "Price cannot be negative"],
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
      validate: {
        validator: function (v) {
          return v >= new Date();
        },
        message: "Start date must be in the future",
      },
    },
    leaseDuration: {
      type: String,
      enum: {
        values: [
          "Month-To-Month / Flexible",
          "1 Months",
          "2 Months",
          "3 Months",
          "4 Months",
          "5 Months",
          "6 Months",
          "7 Months",
          "8 Months",
          "9 Months",
          "10 Months",
          "11 Months",
          "12 Months",
        ],
        message: "{VALUE} is not a valid lease duration",
      },
      required: [true, "Lease duration is required"],
    },
    location: {
      type: String,
      // required: [true, "Location is required"],
      trim: true,
    },
    streetName: {
      type: String,
      trim: true,
    },
    nearestIntersection: {
      type: String,
      trim: true,
    },
    numberOfBedrooms: {
      type: Number,
      required: [true, "Number of bedrooms is required"],
      min: [1, "Minimum 1 bedroom required"],
      max: [5, "Maximum 5 bedrooms allowed"],
    },
    numberOfBathrooms: {
      type: Number,
      required: [true, "Number of bathrooms is required"],
      min: [1, "Minimum 1 bathroom required"],
      max: [5, "Maximum 5 bathrooms allowed"],
    },
    coupleFriendly: {
      type: Boolean,
      default: false,
    },
    amenities: [
      {
        type: String,
        enum: {
          values: [
            "Pet Friendly",
            "Parking",
            "Utilities",
            "Wi-Fi",
            "Laundry",
            "Air Conditioning",
            "Furnished",
            "Storage",
            "Balcony",
            "Heating",
            "Dishwasher",
            "Gym",
          ],
          message: "{VALUE} is not a valid amenity",
        },
      },
    ],
    description: [
      {
        type: String,
        trim: true,
      },
    ],
    walkingDistanceTo: [
      {
        type: String,
        trim: true,
      },
    ],
    isRented: {
      type: Boolean,
      default: false,
    },
    hidden: {
      type: Boolean,
      default: false,
    },
    // Metadata fields
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // Automatically manage createdAt and updatedAt
    toJSON: { virtuals: true }, // Include virtuals when data is converted to JSON
    toObject: { virtuals: true },
  }
);

// Virtual for full property description
rentalPropertySchema.virtual("fullDescription").get(function () {
  return this.description && this.description.length > 0
    ? this.description.join("\n")
    : "";
});

// Middleware to handle pre-save operations
rentalPropertySchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Index for faster queries
rentalPropertySchema.index({ location: 1 });
rentalPropertySchema.index({ propertyType: 1 });
rentalPropertySchema.index({ monthlyPrice: 1 });
rentalPropertySchema.index({ isActive: 1 });

// Create and export the model
const RentalProperty = mongoose.model("RentalProperty", rentalPropertySchema);

module.exports = RentalProperty;
