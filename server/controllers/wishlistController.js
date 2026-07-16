const asyncHandler = require('express-async-handler');
const wishlistService = require('../services/wishlistService');

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.user._id);
  res.status(200).json({ success: true, data: { wishlist } });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.addToWishlist(req.user._id, req.body.productId);
  res.status(200).json({ success: true, data: { wishlist } });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.removeFromWishlist(req.user._id, req.params.productId);
  res.status(200).json({ success: true, data: { wishlist } });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
