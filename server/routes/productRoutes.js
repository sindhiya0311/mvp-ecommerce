const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { productValidator } = require('../validators/productValidator');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/productController');

// Public
router.get('/', ctrl.getProducts);

// Seller - specific routes before the dynamic slug route
router.get('/seller/mine', protect, authorize('seller'), ctrl.getSellerProducts);

// Admin
router.get('/admin/pending', protect, authorize('admin'), ctrl.getPendingProducts);
router.put('/admin/:id/approval', protect, authorize('admin'), ctrl.setProductApproval);

router.post(
  '/',
  protect,
  authorize('seller'),
  upload.array('images', 8),
  productValidator,
  validate,
  ctrl.createProduct
);

router.get('/:slug', ctrl.getProductBySlug);

router.put('/:id', protect, authorize('seller', 'admin'), upload.array('images', 8), ctrl.updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), ctrl.deleteProduct);
router.delete('/:id/images/:publicId', protect, authorize('seller'), ctrl.removeProductImage);

// Reviews
router.post('/:id/reviews', protect, ctrl.addReview);
router.put('/:id/reviews', protect, ctrl.updateReview);
router.delete('/:id/reviews', protect, ctrl.deleteReview);

module.exports = router;
