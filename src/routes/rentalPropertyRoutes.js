const express = require('express');
const router = express.Router();
const rentalController = require('../controllers/rentalPropertyController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/', rentalController.getRentals);
router.get('/:id', rentalController.getRentalById);

// Protected routes - require authentication
router.post('/', authMiddleware, rentalController.createRental);
router.delete('/:id', authMiddleware, rentalController.deleteRental);
router.get('/user/mylistings', authMiddleware, rentalController.getMyListings);

module.exports = router;