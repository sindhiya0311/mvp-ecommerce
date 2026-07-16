const asyncHandler = require('express-async-handler');
const cartService = require('../services/cartService');

const respondWithCart = (res, status, cart) => {
  const totals = cartService.computeTotals(cart);
  res.status(status).json({ success: true, data: { cart, totals } });
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  respondWithCart(res, 200, cart);
});

const addToCart = asyncHandler(async (req, res) => {
  const cart = await cartService.addToCart(req.user._id, req.body.productId, req.body.quantity || 1);
  respondWithCart(res, 200, cart);
});

const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateCartItem(req.user._id, req.params.itemId, req.body.quantity);
  respondWithCart(res, 200, cart);
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCartItem(req.user._id, req.params.itemId);
  respondWithCart(res, 200, cart);
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  respondWithCart(res, 200, cart);
});

const applyCoupon = asyncHandler(async (req, res) => {
  const cart = await cartService.applyCoupon(req.user._id, req.body.code);
  respondWithCart(res, 200, cart);
});

const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCoupon(req.user._id);
  respondWithCart(res, 200, cart);
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart, applyCoupon, removeCoupon };
