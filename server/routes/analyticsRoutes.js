const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/analyticsController');

router.get('/seller', protect, authorize('seller'), ctrl.getSellerDashboard);
router.get('/admin', protect, authorize('admin'), ctrl.getAdminDashboard);

module.exports = router;
