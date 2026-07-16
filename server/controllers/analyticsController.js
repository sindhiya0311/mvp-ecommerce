const asyncHandler = require('express-async-handler');
const analyticsService = require('../services/analyticsService');

const getSellerDashboard = asyncHandler(async (req, res) => {
  const data = await analyticsService.getSellerDashboard(req.user._id);
  res.status(200).json({ success: true, data });
});

const getAdminDashboard = asyncHandler(async (req, res) => {
  const data = await analyticsService.getAdminDashboard();
  res.status(200).json({ success: true, data });
});

module.exports = { getSellerDashboard, getAdminDashboard };
