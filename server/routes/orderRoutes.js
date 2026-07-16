const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/orderController');

router.use(protect);

router.post('/', ctrl.placeOrder);
router.get('/mine', ctrl.getMyOrders);
router.get('/seller/mine', authorize('seller'), ctrl.getSellerOrders);
router.get('/admin/all', authorize('admin'), ctrl.getAllOrders);
router.get('/:id', ctrl.getOrderById);
router.put('/:id/cancel', ctrl.cancelOrder);
router.put('/:id/item-status', authorize('seller'), ctrl.updateItemStatus);

module.exports = router;
