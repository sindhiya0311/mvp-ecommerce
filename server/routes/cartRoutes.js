const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/cartController');

router.use(protect);

router.get('/', ctrl.getCart);
router.post('/items', ctrl.addToCart);
router.put('/items/:itemId', ctrl.updateCartItem);
router.delete('/items/:itemId', ctrl.removeCartItem);
router.delete('/', ctrl.clearCart);
router.post('/coupon', ctrl.applyCoupon);
router.delete('/coupon', ctrl.removeCoupon);

module.exports = router;
