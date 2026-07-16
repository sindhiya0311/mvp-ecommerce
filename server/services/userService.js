const User = require('../models/User');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');

const updateProfile = async (userId, updates) => {
  const allowed = ['name', 'phone', 'sellerProfile'];
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  if (updates.name) user.name = updates.name;
  if (updates.phone) user.phone = updates.phone;
  if (updates.sellerProfile && user.role === 'seller') {
    user.sellerProfile.storeName = updates.sellerProfile.storeName ?? user.sellerProfile.storeName;
    user.sellerProfile.storeDescription =
      updates.sellerProfile.storeDescription ?? user.sellerProfile.storeDescription;
    user.sellerProfile.gstNumber = updates.sellerProfile.gstNumber ?? user.sellerProfile.gstNumber;
  }

  await user.save();
  return user.toSafeObject();
};

const updateAvatar = async (userId, fileBuffer) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId);
  }

  const { url, publicId } = await uploadBufferToCloudinary(fileBuffer, 'ecommerce/avatars');
  user.avatar = { url, publicId };
  await user.save();
  return user.toSafeObject();
};

const addAddress = async (userId, address) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  if (address.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }
  if (user.addresses.length === 0) address.isDefault = true;

  user.addresses.push(address);
  await user.save();
  return user.addresses;
};

const updateAddress = async (userId, addressId, updates) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const address = user.addresses.id(addressId);
  if (!address) throw Object.assign(new Error('Address not found'), { statusCode: 404 });

  if (updates.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }
  Object.assign(address, updates);
  await user.save();
  return user.addresses;
};

const deleteAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  user.addresses = user.addresses.filter((a) => a._id.toString() !== addressId);
  await user.save();
  return user.addresses;
};

// ---------- Admin ----------

const listUsers = async ({ role, search, page = 1, limit = 20 }) => {
  const query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);

  return { users, total, page: Number(page), pages: Math.ceil(total / limit) };
};

const setUserActive = async (userId, isActive) => {
  const user = await User.findByIdAndUpdate(userId, { isActive }, { new: true }).select('-password');
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  return user;
};

const deleteUser = async (userId) => {
  const user = await User.findByIdAndDelete(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  return user;
};

const setSellerApproval = async (userId, approvalStatus) => {
  const user = await User.findById(userId);
  if (!user || user.role !== 'seller') {
    throw Object.assign(new Error('Seller not found'), { statusCode: 404 });
  }
  user.sellerProfile.approvalStatus = approvalStatus;
  await user.save();
  return user.toSafeObject();
};

const setSellerSuspension = async (userId, isSuspended) => {
  const user = await User.findById(userId);
  if (!user || user.role !== 'seller') {
    throw Object.assign(new Error('Seller not found'), { statusCode: 404 });
  }
  user.sellerProfile.isSuspended = isSuspended;
  user.isActive = !isSuspended;
  await user.save();
  return user.toSafeObject();
};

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
