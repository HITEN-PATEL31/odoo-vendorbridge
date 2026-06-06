const express = require('express');
const router = express.Router();
const { createRfq, getAllRfqs, getRfqById, updateRfqStatus } = require('../controllers/rfqController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('Procurement Officer', 'Admin'), createRfq);
router.get('/', protect, getAllRfqs);
router.get('/:id', protect, getRfqById);
router.put('/:id/status', protect, authorize('Procurement Officer', 'Admin'), updateRfqStatus);

module.exports = router;
