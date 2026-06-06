const express = require('express');
const router = express.Router();
const { getDashboardMetrics, getAdminLogs } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/metrics', protect, getDashboardMetrics);
router.get('/logs', protect, authorize('Admin'), getAdminLogs);

module.exports = router;
