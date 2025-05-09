// routes/locationRoutes.js
const express = require('express');
const router = express.Router();
const RentalProperty = require('../models/listingModal');

/**
 * @route   GET /api/locations
 * @desc    Get unique locations from rental properties based on search term
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const searchTerm = req.query.search || '';

    // Find unique locations that match the search term (case insensitive)
    const uniqueLocations = await RentalProperty.aggregate([
      { 
        $match: { 
          location: { 
            $regex: searchTerm, 
            $options: 'i' 
          } 
        } 
      },
      // Group by location to get unique values
      { 
        $group: { 
          _id: '$location' 
        } 
      },
      // Sort alphabetically
      { 
        $sort: { 
          _id: 1 
        } 
      },
      // Limit to 10 results to avoid large responses
      { $limit: 10 },
      // Project to get a clean array of location strings
      { 
        $project: { 
          _id: 0, 
          location: '$_id' 
        } 
      }
    ]);

    // Extract just the location strings from the result
    const locations = uniqueLocations.map(item => item.location);

    res.status(200).json({
      success: true,
      data: locations
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;