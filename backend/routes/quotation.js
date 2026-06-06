const express = require('express');
const router = express.Router();
const { submitQuotation, getQuotationsForRfq, getVendorQuotations, getQuotationById } = require('../controllers/quotationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('Vendor'), submitQuotation);
router.get('/rfq/:rfqId', protect, getQuotationsForRfq);
router.get('/vendor', protect, authorize('Vendor'), getVendorQuotations);
router.get('/:id', protect, getQuotationById);

module.exports = router;
