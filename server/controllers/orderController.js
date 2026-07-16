const asyncHandler = require('express-async-handler');
const orderService = require('../services/orderService');

const placeOrder = asyncHandler(async (req, res) => {
  const order = await orderService.placeOrder(req.user._id, req.body);
  res.status(201).json({ success: true, data: { order } });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getMyOrders(req.user._id, req.query);
  res.status(200).json({ success: true, data: result });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, req.user);
  res.status(200).json({ success: true, data: { order } });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(req.params.id, req.user._id, req.body.reason);
  res.status(200).json({ success: true, data: { order } });
});

const getSellerOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getSellerOrders(req.user._id, req.query);
  res.status(200).json({ success: true, data: result });
});

const updateItemStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateItemStatus(
    req.params.id,
    req.user._id,
    req.body.productId,
    req.body.itemStatus
  );
  res.status(200).json({ success: true, data: { order } });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getAllOrders(req.query);
  res.status(200).json({ success: true, data: result });
});

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getSellerOrders,
  updateItemStatus,
  getAllOrders,
};
