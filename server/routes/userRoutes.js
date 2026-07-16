const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const ctrl = require('../controllers/userController');

router.use(protect);

router.put('/profile', ctrl.updateProfile);
router.put('/avatar', upload.single('avatar'), ctrl.updateAvatar);

router.post('/addresses', ctrl.addAddress);
router.put('/addresses/:addressId', ctrl.updateAddress);
router.delete('/addresses/:addressId', ctrl.deleteAddress);

// Admin only
router.get('/', authorize('admin'), ctrl.listUsers);
router.put('/:id/active', authorize('admin'), ctrl.setUserActive);
router.delete('/:id', authorize('admin'), ctrl.deleteUser);
router.put('/:id/seller-approval', authorize('admin'), ctrl.setSellerApproval);
router.put('/:id/seller-suspension', authorize('admin'), ctrl.setSellerSuspension);

module.exports = router;
