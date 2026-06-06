const express = require('express');
const router = express.Router();
const { getAllInvoices, getVendorInvoices, getInvoiceById, updateInvoiceStatus, simulateEmail } = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getAllInvoices);
router.get('/vendor', protect, authorize('Vendor'), getVendorInvoices);
router.get('/:id', protect, getInvoiceById);
router.put('/:id/status', protect, authorize('Procurement Officer', 'Admin'), updateInvoiceStatus);
router.post('/:id/simulate-email', protect, simulateEmail);

module.exports = router;
