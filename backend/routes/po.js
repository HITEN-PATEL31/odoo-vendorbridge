const express = require('express');
const router = express.Router();
const { createPO, getAllPOs, getPOById, updatePOStatus } = require('../controllers/poController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('Procurement Officer', 'Admin'), createPO);
router.get('/', protect, getAllPOs);
router.get('/:id', protect, getPOById);
router.put('/:id/status', protect, authorize('Procurement Officer', 'Vendor', 'Admin'), updatePOStatus);

module.exports = router;
