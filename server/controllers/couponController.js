const asyncHandler = require('express-async-handler');
const couponService = require('../services/couponService');

const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await couponService.createCoupon(req.user._id, req.body, req.user.role === 'admin');
  res.status(201).json({ success: true, data: { coupon } });
});

const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await couponService.getCoupons(req.user._id, req.user.role === 'admin');
  res.status(200).json({ success: true, data: { coupons } });
});

const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await couponService.updateCoupon(
    req.params.id,
    req.user._id,
    req.user.role === 'admin',
    req.body
  );
  res.status(200).json({ success: true, data: { coupon } });
});

const deleteCoupon = asyncHandler(async (req, res) => {
  await couponService.deleteCoupon(req.params.id, req.user._id, req.user.role === 'admin');
  res.status(200).json({ success: true, message: 'Coupon deleted' });
});

module.exports = { createCoupon, getCoupons, updateCoupon, deleteCoupon };
