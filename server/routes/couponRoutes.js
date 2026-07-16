const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/couponController');

router.use(protect);
router.use(authorize('seller', 'admin'));

router.post('/', ctrl.createCoupon);
router.get('/', ctrl.getCoupons);
router.put('/:id', ctrl.updateCoupon);
router.delete('/:id', ctrl.deleteCoupon);

module.exports = router;
