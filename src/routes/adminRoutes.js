const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController')

// router.use(authMiddleware)

router.get('/landlord-details',adminController.getAllLandlords)

router.get('/renter-details',adminController.getAllRenters)

router.put('/renter-details/:renterId', adminController.updateRenter);

router.delete('/renter-details/:renterId', adminController.deleteRenter);

router.get('/property-details',adminController.getAllListings)

router.put('/property-details/:propertyId',adminController.updateListing)

router.get('/admin-details',adminController.getCurrentUser)

router.get('/admin-stats',adminController.getStatsData)

router.post("/create-admin", adminController.createAdmin);

router.put("/update-admin/:id", adminController.updateAdmin);

router.delete("/delete-admin/:id", adminController.deleteAdmin);

router.get("/current-admin", adminController.getCurrentUser);

router.get('/admin-collectiveInfo',adminController.getAllAdmins)

router.put('/landlord-details/:landlordId', adminController.updateLandlord);

router.delete('/landlord-details/:landlordId', adminController.deleteLandlord);


module.exports = router;