const RentalProperty = require('../models/listingModal');
const User = require('../models/userModal');
const Chat = require('../models/chatModal');
const convert = require('heic-convert');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const uploadOnCloudinary = require("../utils/cloudinary")
const fs = require('fs');
const path = require('path');
require("dotenv").config()


exports.uploadImages = async (req, res, next) => {
  try {
    const imageFiles = req.files || [];
    const imageUrls = [];

    // ① Collect URLs (if any sent in multipart/form-data)
    if (req.body.images) {
      if (Array.isArray(req.body.images)) {
        imageUrls.push(...req.body.images.filter(url => url.startsWith('https://')));
      } else if (typeof req.body.images === 'string' && req.body.images.startsWith('https://')) {
        imageUrls.push(req.body.images);
      }
    }

    // ② Upload any new files from multer
    const uploadPromises = imageFiles.map(async (file) => {
      let filePathToUpload = file.path;
      let finalFilePathToDelete = file.path;

      if (file.mimetype === 'image/heic' || file.mimetype === 'image/heif') {
        const inputBuffer = await fs.promises.readFile(file.path);
        const outputBuffer = await convert({
          buffer: inputBuffer,
          format: 'JPEG',
          quality: 0.8
        });

        const newFileName = `${path.basename(file.filename, path.extname(file.filename))}.jpeg`;
        const newFilePath = path.join(path.dirname(file.path), newFileName);

        await fs.promises.writeFile(newFilePath, outputBuffer);
        filePathToUpload = newFilePath;
      }

      const result = await uploadOnCloudinary(filePathToUpload);
      await fs.promises.unlink(finalFilePathToDelete).catch(() => { });
      if (filePathToUpload !== finalFilePathToDelete)
        await fs.promises.unlink(filePathToUpload).catch(() => { });

      return result.secure_url;
    });

    const newUploads = await Promise.all(uploadPromises);

    // ③ Combine both URLs and uploaded image links
    req.cloudinaryImages = [...imageUrls, ...newUploads];

    next();
  } catch (error) {
    console.error("Error in image upload middleware:", error);
    return res.status(500).json({
      success: false,
      message: "Error uploading images",
      error: error.message
    });
  }
};

// Middleware to handle file uploads


// Create a new rental property listing
// The actual controller function
exports.createRental = async (req, res) => {
  console.log("Inside the create rental");
  try {
    console.log("Inside the try block");
    console.log("Request body keys:", Object.keys(req.body));

    // When receiving multipart/form-data, we need to handle req.body.rentalData
    let rentalData;

    if (req.body.rentalData) {
      // Parse the JSON string from the form field
      try {
        rentalData = JSON.parse(req.body.rentalData);
        console.log("Successfully parsed rentalData");
      } catch (e) {
        console.error("Failed to parse rentalData:", e);
        return res.status(400).json({
          success: false,
          message: 'Invalid rental data format'
        });
      }
    } else {
      // Fallback to using the whole body (not likely to work with multipart/form-data)
      rentalData = req.body;
      console.log("Using entire request body as rental data");
    }

    // Check if user exists
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Add the current user as owner
    rentalData.listedBy = req.user._id;
    console.log("Added user ID:", req.user._id);

    // Add image URLs from Cloudinary (from the uploadImages middleware)
    if (req.cloudinaryImages && req.cloudinaryImages.length > 0) {
      console.log(`Adding ${req.cloudinaryImages.length} Cloudinary image URLs`);
      rentalData.images = [...(rentalData.images || []), ...req.cloudinaryImages];
    } else {
      console.log("No Cloudinary images found");
      rentalData.images = [];
    }

    // Create new rental property
    console.log("Creating new rental");
    const newRental = new RentalProperty(rentalData);
    const savedRental = await newRental.save();
    console.log("Rental saved with ID:", savedRental._id);

    // Add this listing to the user's listingsCreated array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { listingsCreated: savedRental._id }
    });

    res.status(201).json({
      success: true,
      data: savedRental
    });
  } catch (error) {
    console.error('Error creating rental:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};


exports.editRental = async (req, res) => {
  console.log("Inside the edit rental controller");

  try {
    const { id } = req.params;
    console.log("Editing rental with ID:", id);
    console.log("Request body keys:", Object.keys(req.body));

    let rentalData;

    if (req.body.rentalData) {
      try {
        rentalData = JSON.parse(req.body.rentalData);
        console.log("Successfully parsed rentalData");
      } catch (e) {
        console.error("Failed to parse rentalData:", e);
        return res.status(400).json({
          success: false,
          message: 'Invalid rental data format',
        });
      }
    } else {
      rentalData = req.body;
      console.log("Using entire request body as rental data");
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // Add Cloudinary images (optional update)
    if (req.cloudinaryImages && req.cloudinaryImages.length > 0) {
      // MERGE existing images (from frontend) with new images (from middleware)
      rentalData.images = [...(rentalData.images || []), ...req.cloudinaryImages];
    }

    // Find rental and ensure it belongs to the user
    const rental = await RentalProperty.findById(id);

    if (!rental) {
      return res.status(404).json({
        success: false,
        message: 'Rental listing not found',
      });
    }

    if (rental.listedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this listing',
      });
    }

    // Update the rental
    const updatedRental = await RentalProperty.findByIdAndUpdate(id, rentalData, {
      new: true,
      runValidators: true,
    });

    console.log("Rental updated successfully:", updatedRental._id);

    res.status(200).json({
      success: true,
      data: updatedRental,
    });
  } catch (error) {
    console.error('Error editing rental:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message,
    });
  }
};

// Get all rental properties with filtering
// Get all rental properties with filtering
exports.getRentals = async (req, res) => {
  try {
    // Build query based on request parameters
    let query = {};

    query.hidden = { $ne: true };

    // Filter by propertyType - support multiple property types
    if (req.query.propertyType) {
      // Check if it's an array (multiple property types)
      if (Array.isArray(req.query.propertyType)) {
        console.log('Property Types (Array):', req.query.propertyType);
        query.propertyType = { $in: req.query.propertyType };
      } else {
        console.log('Property Type (Single):', req.query.propertyType);
        query.propertyType = req.query.propertyType;
      }
    }

    // Filter by location (simple text search)
    if (req.query.location) {
      // If "Current Location" is selected, don't apply the filter
      // This will be handled by frontend geolocation in the future
      if (req.query.location !== "Current Location") {
        query.location = { $regex: req.query.location, $options: 'i' };
        console.log('Location Filter:', query.location);
      }
    }

    // Filter by price range
    if (req.query.minPrice || req.query.maxPrice) {
      query.monthlyPrice = {};
      if (req.query.minPrice) {
        query.monthlyPrice.$gte = Number(req.query.minPrice);
      }
      if (req.query.maxPrice) {
        query.monthlyPrice.$lte = Number(req.query.maxPrice);
      }
    }

    // Filter by bedrooms
    if (req.query.bedrooms) {
      query.numberOfBedrooms = Number(req.query.bedrooms);
    }

    // Filter by bathrooms
    if (req.query.bathrooms) {
      query.numberOfBathrooms = Number(req.query.bathrooms);
    }

    // Filter by amenities
    if (req.query.amenities) {
      const amenitiesArray = req.query.amenities.split(',');
      query.amenities = { $all: amenitiesArray };
    }

    // Filter by coupleFriendly
    if (req.query.coupleFriendly) {
      query.coupleFriendly = req.query.coupleFriendly === 'true';
    }

    // Lease Duration filter
    // Lease Duration filter
    if (req.query.leaseDuration) {
      const leaseFilter = req.query.leaseDuration;

      if (leaseFilter === 'Month-To-Month / Flexible,6 Months') {
        // Less than 6 months
        query.leaseDuration = {
          $in: [
            'Month-To-Month / Flexible',
            '1 Months', '2 Months', '3 Months',
            '4 Months', '5 Months'
          ]
        };
      } else if (leaseFilter === '12 Months') {
        // More than or equal to 6 months
        query.leaseDuration = {
          $in: [
            // 'Month-To-Month / Flexible',
            '6 Months', '7 Months', '8 Months', '9 Months',
            '10 Months', '11 Months', '12 Months'
          ]
        };
      }
    }



    console.log('Final query:', JSON.stringify(query, null, 2));

    // Get all results without pagination
    // Sort by newest first
    const rentals = await RentalProperty.find(query)
      .populate('listedBy', 'fullName email profilePicture')
      .sort({ createdAt: -1 });

    console.log(`Found ${rentals.length} properties matching the criteria`);

    res.status(200).json({
      success: true,
      count: rentals.length,
      data: rentals
    });
  } catch (error) {
    console.error('Error in getRentals controller:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// Get single rental property by ID
exports.getRentalById = async (req, res) => {
  try {
    const rental = await RentalProperty.findById(req.params.id)
      .populate('listedBy', 'fullName email profilePicture');

    if (!rental) {
      return res.status(404).json({
        success: false,
        message: 'Rental property not found'
      });
    }

    res.status(200).json({
      success: true,
      data: rental
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

exports.deleteRental = async (req, res) => {
  try {
    const rental = await RentalProperty.findById(req.params.id);

    if (!rental) {
      return res.status(404).json({
        success: false,
        message: 'Rental property not found'
      });
    }

    // Check if user is the property owner or admin
    if (rental.listedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing'
      });
    }

    // ❌ DELETE ASSOCIATED CHATS
    const deletedChats = await Chat.deleteMany({ rentalProperty: rental._id });
    console.log(`Deleted ${deletedChats.deletedCount} chats for this property`);

    // Delete rental property
    await rental.deleteOne();

    // Remove from user's listings
    await User.findByIdAndUpdate(rental.listedBy, {
      $pull: { listingsCreated: rental._id }
    });

    res.status(200).json({
      success: true,
      message: 'Rental property and related chats deleted successfully',
      data: {}
    });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};


// Get listings by current user
exports.getMyListings = async (req, res) => {
  try {
    const rentals = await RentalProperty.find({ listedBy: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: rentals.length,
      data: rentals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// Get listings by property type (for direct API access)
exports.getRentalsByPropertyType = async (req, res) => {
  try {
    const propertyType = req.params.propertyType;

    // Execute query and exclude hidden listings
    const rentals = await RentalProperty.find({
      propertyType,
      hidden: { $ne: true } 
    })
      .populate('listedBy', 'fullName email profilePicture')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: rentals.length,
      data: rentals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};



exports.markRented = async (req, res) => {
  try {

    const rental = await RentalProperty.findOne({
      _id: req.body.id,
      listedBy: req.user.id
    });

    const { rented } = req.body;

    if (!rental) {
      return res.status(404).json({
        success: false,
        message: 'Rental property not found'
      });
    }

    // Check if user is the property owner
    if (rental.listedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark this listing as rented'
      });
    }

    rental.isRented = rented;
    await rental.save();

    res.status(200).json({
      success: true,
      message: 'Rental property marked successfully',
      data: rental
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};