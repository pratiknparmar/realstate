const express = require('express');
const router = express.Router();
const rentalController = require('../controllers/rentalPropertyController');
const authMiddleware = require('../middleware/authMiddleware');
const { upload } = require('../middleware/multer');

// Public routes
router.get('/', rentalController.getRentals);
router.get('/type/:propertyType', rentalController.getRentalsByPropertyType);
router.get('/:id', rentalController.getRentalById);

// Protected routes - require authentication
router.post('/',
    authMiddleware,
    upload.array('images', 10), // Allow up to 10 images with field name 'images'
    rentalController.uploadImages,
    rentalController.createRental
);
router.put('/:id', authMiddleware,  upload.array('images', 10), // Allow up to 10 images with field name 'images'
    rentalController.uploadImages, rentalController.editRental)
router.put('/user/editListing', authMiddleware, rentalController.markRented);
router.delete('/:id', authMiddleware, rentalController.deleteRental);
router.get('/user/mylistings', authMiddleware, rentalController.getMyListings);

module.exports = router;