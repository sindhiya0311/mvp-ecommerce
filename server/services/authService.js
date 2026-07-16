const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const registerUser = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.statusCode = 400;
    throw err;
  }

  const userData = { name, email, password, role: role === 'seller' ? 'seller' : 'buyer' };

  if (userData.role === 'seller') {
    userData.sellerProfile = { approvalStatus: 'pending' };
  }

  const user = await User.create(userData);
  const token = generateToken(user._id, user.role);
  return { user: user.toSafeObject(), token };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  if (!user.isActive) {
    const err = new Error('This account has been suspended. Contact support.');
    err.statusCode = 403;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id, user.role);
  return { user: user.toSafeObject(), token };
};

module.exports = { registerUser, loginUser };
