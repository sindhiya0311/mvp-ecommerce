const User = require('../models/User');
const Product = require('../models/Product');

const getWishlist = async (userId) => {
  const user = await User.findById(userId).populate({
    path: 'wishlist',
    select: 'name images price finalPrice ratings numReviews stock slug status',
  });
  return user.wishlist.filter((p) => p && p.status === 'approved');
};

const addToWishlist = async (userId, productId) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  await User.findByIdAndUpdate(userId, { $addToSet: { wishlist: productId } });
  return getWishlist(userId);
};

const removeFromWishlist = async (userId, productId) => {
  await User.findByIdAndUpdate(userId, { $pull: { wishlist: productId } });
  return getWishlist(userId);
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
