const RentalProperty = require('../models/listingModal');
const User = require('../models/userModal');

// Create a new rental property listing
exports.createRental = async (req, res) => {
  try {
    // Add the current user as the owner
    req.body.listedBy = req.user.id;
    
    // Create new rental property
    const newRental = new RentalProperty(req.body);
    const savedRental = await newRental.save();
    
    // Add this listing to the user's listingsCreated array
    await User.findByIdAndUpdate(req.user.id, {
      $push: { listingsCreated: savedRental._id }
    });
    
    res.status(201).json({
      success: true,
      data: savedRental
    });
  } catch (error) {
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

// Get all rental properties with filtering
exports.getRentals = async (req, res) => {
  try {
    // Build query based on request parameters
    let query = {};
    
    // Filter by propertyType
    if (req.query.propertyType) {
      query.propertyType = req.query.propertyType;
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
    
    // Filter by location (simple text search)
    if (req.query.location) {
      query.location = { $regex: req.query.location, $options: 'i' };
    }

    // Filter by coupleFriendly
    if (req.query.coupleFriendly) {
      query.coupleFriendly = req.query.coupleFriendly === 'true';
    }
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;
    
    // Sorting
    let sort = {};
    if (req.query.sort) {
      const sortFields = req.query.sort.split(',');
      sortFields.forEach(field => {
        if (field.startsWith('-')) {
          sort[field.substring(1)] = -1;
        } else {
          sort[field] = 1;
        }
      });
    } else {
      sort = { createdAt: -1 };  // Default sort by newest
    }
    
    // Execute query with pagination
    const rentals = await RentalProperty.find(query)
      .populate('listedBy', 'fullName email profilePicture')
      .sort(sort)
      .skip(skip)
      .limit(limit);
    
    // Get total count for pagination
    const total = await RentalProperty.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: rentals.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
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

// Delete a rental property
exports.deleteRental = async (req, res) => {
  try {
    const rental = await RentalProperty.findById(req.params.id);
    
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
        message: 'Not authorized to delete this listing'
      });
    }
    
    // Remove from database
    await rental.deleteOne();
    
    // Remove from user's listings
    await User.findByIdAndUpdate(rental.listedBy, {
      $pull: { listingsCreated: rental._id }
    });
    
    res.status(200).json({
      success: true,
      message: 'Rental property deleted successfully',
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