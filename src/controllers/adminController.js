const User = require('../models/userModal');
const RentalProperty = require('../models/listingModal');
const Chat = require('../models/chatModal')

exports.getAllLandlords = async (req, res) => {
  try {
    // Find all users who have created at least one listing
    const landlords = await User.find({ listingsCreated: { $exists: true, $not: { $size: 0 } } })
      .select('fullName profilePicture phoneNumber email listingsCreated wishlist') // Pick only fields you need
      .populate({
        path: 'listingsCreated',
        model: 'RentalProperty',
        select: 'propertyType monthlyPrice location images isRented leaseDuration amenities', // Fields you want from listings
      })
      .populate({
        path: 'wishlist',
        model: 'RentalProperty',
        select: 'propertyType monthlyPrice location images leaseDuration amenities', // Fields you want from wishlist
      });

    if (!landlords || landlords.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No landlords found',
      });
    }

    res.status(200).json({
      success: true,
      count: landlords.length,
      landlords,
    });
  } catch (error) {
    console.error('Error fetching landlords:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.updateLandlord = async (req, res) => {
  try {
    const { landlordId } = req.params;
    const { fullName, email, phoneNumber } = req.body;

    if (!fullName && !email && !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required"
      });
    }

    const updatedLandlord = await User.findByIdAndUpdate(
      landlordId,
      { fullName, email, phoneNumber }, // 👈 include all fields
      { new: true, runValidators: true, select: "-password" }
    );

    if (!updatedLandlord) {
      return res.status(404).json({
        success: false,
        message: "Landlord not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Landlord updated successfully",
      landlord: updatedLandlord
    });
  } catch (error) {
    console.error("Error updating landlord:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};


exports.deleteLandlord = async (req, res) => {
  try {
    const { landlordId } = req.params;

    // Find and delete the landlord
    const deletedLandlord = await User.findByIdAndDelete(landlordId);

    if (!deletedLandlord) {
      return res.status(404).json({
        success: false,
        message: 'Landlord not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Landlord account deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting landlord:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getAllRenters = async (req, res) => {
  try {
    // Step 1: Find all chats that are about a property
    const chats = await Chat.find({ rentalProperty: { $exists: true } })
      .populate('users', 'fullName email phoneNumber profilePicture wishlist aboutYou')
      .populate('rentalProperty', 'propertyType location images monthlyPrice leaseDuration amenities fullDescription listedBy');

    // Step 2: Collect renter IDs and map properties they are interested in
    const rentersMap = new Map(); // key = renterId, value = { userInfo, associatedProperties: [], wishlistedProperties: [] }

    chats.forEach(chat => {
      const listerId = chat.rentalProperty?.listedBy?.toString();
      chat.users.forEach(u => {
        const userId = u._id.toString();
        if (userId !== listerId) {
          if (!rentersMap.has(userId)) {
            rentersMap.set(userId, {
              userInfo: {
                _id: u._id,
                fullName: u.fullName,
                email: u.email,
                phoneNumber: u.phoneNumber,
                profilePicture: u.profilePicture,
                wishlist: u.wishlist || [],
                aboutYou: u.aboutYou || ''
              },
              associatedProperties: [],
              wishlistedProperties: []
            });
          }

          // Add the property from chat as an associated property
          rentersMap.get(userId).associatedProperties.push(chat.rentalProperty);

          // Add wishlisted properties if any
          if (u.wishlist && u.wishlist.length > 0) {
            // Assuming wishlist stores property IDs, fetch full property details
            rentersMap.get(userId).wishlistedProperties.push(...u.wishlist);
          }
        }
      });
    });

    // Step 3: If wishlist IDs exist, fetch their full details from Property collection
    const allWishlistIds = [];
    rentersMap.forEach(r => {
      r.wishlistedProperties.forEach(id => allWishlistIds.push(id));
    });

    const wishlistedProperties = await RentalProperty.find({ _id: { $in: allWishlistIds } })
      .select('images propertyType monthlyPrice leaseDuration location amenities fullDescription');

    // Map wishlisted property details to each renter
    rentersMap.forEach(r => {
      r.wishlistedProperties = r.wishlistedProperties
        .map(id => wishlistedProperties.find(p => p._id.toString() === id.toString()))
        .filter(Boolean); // remove nulls if any
    });

    // Step 4: Convert Map to Array
    const renters = Array.from(rentersMap.values()).map(r => ({
      ...r.userInfo,
      associatedProperties: r.associatedProperties,
      wishlistedProperties: r.wishlistedProperties
    }));

    res.status(200).json({
      success: true,
      count: renters.length,
      data: renters
    });
  } catch (err) {
    console.error("Error fetching renters:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};

exports.updateRenter = async (req, res) => {
  try {
    const { renterId } = req.params;
    const { fullName, email, phoneNumber, aboutYou } = req.body;

    // Validate required fields (optional, you can add more validation)
    if (!fullName || !email) {
      return res.status(400).json({
        success: false,
        message: 'Full name and email are required'
      });
    }

    // Find renter and update
    const updatedRenter = await User.findByIdAndUpdate(
      renterId,
      { fullName, email, phoneNumber, aboutYou },
      { new: true, runValidators: true }
    );

    if (!updatedRenter) {
      return res.status(404).json({
        success: false,
        message: 'Renter not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Renter details updated successfully',
      data: updatedRenter
    });
  } catch (err) {
    console.error('Error updating renter:', err);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: err.message
    });
  }
};

exports.deleteRenter = async (req, res) => {
  try {
    const { renterId } = req.params; // match the route param name

    // Check if renter exists
    const renter = await User.findById(renterId);
    if (!renter) {
      return res.status(404).json({ success: false, message: 'Renter not found' });
    }

    // Optional: remove associated data like chats or wishlist references
    await Chat.deleteMany({ users: renterId });
    await User.updateMany(
      { wishlist: renterId },
      { $pull: { wishlist: renterId } }
    );

    // Delete the renter
    await User.findByIdAndDelete(renterId);

    res.status(200).json({ success: true, message: 'Renter deleted successfully' });
  } catch (err) {
    console.error('Error deleting renter:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};


exports.getAllListings = async (req, res) => {
  try {
    const listings = await RentalProperty.find()
      .populate('listedBy', 'email fullName profilePicture displayName') // return user fields
      .sort({ createdAt: -1 })
      .lean({ virtuals: true }); // include virtuals like fullDescription

    res.status(200).json({
      success: true,
      count: listings.length,
      data: listings
    });
  } catch (err) {
    console.error('Error fetching listings:', err);
    res.status(500).json({
      success: false,
      message: 'Server Error. Could not fetch listings.'
    });
  }
};

exports.updateListing = async (req, res) => {
  try {
    const { propertyId  } = req.params;
    console.log("Editing rental with ID:", propertyId );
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

    // Add Cloudinary images (optional update)
    if (req.cloudinaryImages && req.cloudinaryImages.length > 0) {
      console.log(`Updating images with ${req.cloudinaryImages.length} Cloudinary URLs`);
      rentalData.images = req.cloudinaryImages;
    }

    // Find rental and ensure it belongs to the user
    const rental = await RentalProperty.findById(propertyId );

    if (!rental) {
      return res.status(404).json({
        success: false,
        message: 'Rental listing not found',
      });
    }


    // Update the rental
    const updatedRental = await RentalProperty.findByIdAndUpdate(propertyId , rentalData, {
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

exports.getStatsData = async (req, res) => {
  try {
    const listings = await RentalProperty.find()
      .populate('listedBy', 'fullName email phoneNumber');

    const activeLandlords = await User.find({
      listingsCreated: { $exists: true, $ne: [] }
    }).select('fullName email phoneNumber listingsCreated');

    const renters = await User.find({ listingsCreated: { $size: 0 } })
      .select('fullName email phoneNumber wishlist');

    // 📌 Count rented properties as bookings
    const totalBookings = await RentalProperty.countDocuments({ isRented: true });

    res.status(200).json({
      summary: {
        totalListings: listings.length,
        totalLandlords: activeLandlords.length,
        totalRenters: renters.length,
        totalBookings
      },
    });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllAdmins = async (req, res) => {
  try {
    // Find users whose role is "admin"
    const admins = await User.find({ role: "admin" })
      .select("fullName email role profilePicture createdAt"); // include createdAt

    // Map to frontend-friendly shape
    const adminList = admins.map(user => ({
      id: user._id.toString(),
      name: user.fullName,
      email: user.email,
      role: "Admin",
      avatar: user.profilePicture || null,
      createdAt: user.createdAt, // send createdAt
    }));

    res.status(200).json(adminList);
  } catch (err) {
    console.error("Error fetching admins:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createAdmin = async (req, res) => {
  try {
    const { fullName, email, password, phoneNumber } = req.body;

    // Validation
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email and password are required" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    // Create admin
    const admin = new User({
      fullName,
      email,
      password,
      phoneNumber,
      role: "admin",
    });

    await admin.save();

    res.status(201).json({
      message: "Admin created successfully",
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
        createdAt: admin.createdAt,
        status: admin.isActive ? "Active" : "Inactive",
      },
    });
  } catch (error) {
    console.error("Error creating admin:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, phoneNumber, password, isActive } = req.body;

    const admin = await User.findById(id);
    if (!admin || admin.role !== "admin") {
      return res.status(404).json({ message: "Admin not found" });
    }

    if (fullName) admin.fullName = fullName;
    if (email) admin.email = email;
    if (phoneNumber) admin.phoneNumber = phoneNumber;
    if (password) admin.password = password; // 🔑 pre-save hook will hash it

    await admin.save();

    res.json({ message: "Admin updated successfully", admin });
  } catch (error) {
    console.error("Error updating admin:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await User.findById(id);
    if (!admin || admin.role !== "admin") {
      return res.status(404).json({ message: "Admin not found" });
    }

    await admin.deleteOne();

    res.json({ message: "Admin deleted successfully" });
  } catch (error) {
    console.error("Error deleting admin:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};