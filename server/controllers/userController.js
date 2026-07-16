const asyncHandler = require('express-async-handler');
const userService = require('../services/userService');

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  res.status(200).json({ success: true, data: { user } });
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload an image');
  }
  const user = await userService.updateAvatar(req.user._id, req.file.buffer);
  res.status(200).json({ success: true, data: { user } });
});

const addAddress = asyncHandler(async (req, res) => {
  const addresses = await userService.addAddress(req.user._id, req.body);
  res.status(201).json({ success: true, data: { addresses } });
});

const updateAddress = asyncHandler(async (req, res) => {
  const addresses = await userService.updateAddress(req.user._id, req.params.addressId, req.body);
  res.status(200).json({ success: true, data: { addresses } });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const addresses = await userService.deleteAddress(req.user._id, req.params.addressId);
  res.status(200).json({ success: true, data: { addresses } });
});

// ---------- Admin ----------

const listUsers = asyncHandler(async (req, res) => {
  const result = await userService.listUsers(req.query);
  res.status(200).json({ success: true, data: result });
});

const setUserActive = asyncHandler(async (req, res) => {
  const user = await userService.setUserActive(req.params.id, req.body.isActive);
  res.status(200).json({ success: true, data: { user } });
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.status(200).json({ success: true, message: 'User deleted' });
});

const setSellerApproval = asyncHandler(async (req, res) => {
  const user = await userService.setSellerApproval(req.params.id, req.body.approvalStatus);
  res.status(200).json({ success: true, data: { user } });
});

const setSellerSuspension = asyncHandler(async (req, res) => {
  const user = await userService.setSellerSuspension(req.params.id, req.body.isSuspended);
  res.status(200).json({ success: true, data: { user } });
});

module.exports = {
  updateProfile,
  updateAvatar,
  addAddress,
  updateAddress,
  deleteAddress,
  listUsers,
  setUserActive,
  deleteUser,
  setSellerApproval,
  setSellerSuspension,
};
