const express = require('express');
const router = express.Router();
const { getAllVendors, updateVendorStatus } = require('../controllers/vendorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('Procurement Officer', 'Admin'), getAllVendors);
router.put('/:id/status', protect, authorize('Procurement Officer', 'Admin'), updateVendorStatus);

module.exports = router;
