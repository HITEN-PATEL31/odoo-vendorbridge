const express = require('express');
const router = express.Router();
const { submitForApproval, getPendingWorkflows, getAllWorkflows, processApproval } = require('../controllers/workflowController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/submit', protect, authorize('Procurement Officer', 'Admin'), submitForApproval);
router.get('/pending', protect, authorize('Manager / Approver', 'Admin'), getPendingWorkflows);
router.get('/all', protect, getAllWorkflows);
router.put('/:id/process', protect, authorize('Manager / Approver', 'Admin'), processApproval);

module.exports = router;
