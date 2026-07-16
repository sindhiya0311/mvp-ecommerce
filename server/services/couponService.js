const Coupon = require('../models/Coupon');

const createCoupon = async (sellerId, data, isAdmin) => {
  const existing = await Coupon.findOne({ code: data.code.toUpperCase() });
  if (existing) throw Object.assign(new Error('Coupon code already exists'), { statusCode: 400 });

  return Coupon.create({
    ...data,
    code: data.code.toUpperCase(),
    seller: isAdmin ? null : sellerId,
  });
};

const getCoupons = async (sellerId, isAdmin) => {
  const filter = isAdmin ? {} : { seller: sellerId };
  return Coupon.find(filter).sort({ createdAt: -1 });
};

const updateCoupon = async (id, sellerId, isAdmin, updates) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw Object.assign(new Error('Coupon not found'), { statusCode: 404 });
  if (!isAdmin && coupon.seller?.toString() !== sellerId.toString()) {
    throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
  }
  Object.assign(coupon, updates);
  await coupon.save();
  return coupon;
};

const deleteCoupon = async (id, sellerId, isAdmin) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw Object.assign(new Error('Coupon not found'), { statusCode: 404 });
  if (!isAdmin && coupon.seller?.toString() !== sellerId.toString()) {
    throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
  }
  await coupon.deleteOne();
  return true;
};

module.exports = { createCoupon, getCoupons, updateCoupon, deleteCoupon };
