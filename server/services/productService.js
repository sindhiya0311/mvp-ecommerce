const Product = require('../models/Product');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');
const notificationService = require('./notificationService');

const getProducts = async (query) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    rating,
    inStock,
    sort,
    page = 1,
    limit = 12,
  } = query;

  const filter = { status: 'approved', isActive: true };

  if (search) {
    filter.$text = { $search: search };
  }
  if (category) filter.category = category;
  if (brand) filter.brand = { $regex: brand, $options: 'i' };
  if (minPrice || maxPrice) {
    filter.finalPrice = {};
    if (minPrice) filter.finalPrice.$gte = Number(minPrice);
    if (maxPrice) filter.finalPrice.$lte = Number(maxPrice);
  }
  if (rating) filter.ratings = { $gte: Number(rating) };
  if (inStock === 'true') filter.stock = { $gt: 0 };

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { finalPrice: 1 };
  if (sort === 'price_desc') sortOption = { finalPrice: -1 };
  if (sort === 'rating') sortOption = { ratings: -1 };
  if (sort === 'popularity') sortOption = { numReviews: -1 };
  if (sort === 'discount') sortOption = { discount: -1 };
  if (sort === 'newest') sortOption = { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('seller', 'name sellerProfile.storeName')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  return { products, total, page: Number(page), pages: Math.ceil(total / limit) };
};

const getProductBySlug = async (slug) => {
  const product = await Product.findOne({ slug })
    .populate('category', 'name slug')
    .populate('seller', 'name sellerProfile.storeName')
    .populate('reviews.user', 'name avatar');
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  return product;
};

const createProduct = async (sellerId, data, files = []) => {
  const images = [];
  for (const file of files) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, 'ecommerce/products');
    images.push(uploaded);
  }

  const product = await Product.create({
    ...data,
    tags: typeof data.tags === 'string' ? data.tags.split(',').map((t) => t.trim()) : data.tags,
    seller: sellerId,
    images,
    status: 'pending',
  });
  return product;
};

const updateProduct = async (productId, sellerId, isAdmin, updates, newFiles = []) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  if (!isAdmin && product.seller.toString() !== sellerId.toString()) {
    throw Object.assign(new Error('Not authorized to edit this product'), { statusCode: 403 });
  }

  const fields = ['name', 'description', 'category', 'brand', 'price', 'discount', 'stock', 'lowStockThreshold'];
  fields.forEach((f) => {
    if (updates[f] !== undefined) product[f] = updates[f];
  });
  if (updates.tags) {
    product.tags = typeof updates.tags === 'string' ? updates.tags.split(',').map((t) => t.trim()) : updates.tags;
  }

  if (newFiles.length > 0) {
    for (const file of newFiles) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, 'ecommerce/products');
      product.images.push(uploaded);
    }
  }

  // Editing resets approval unless admin is editing
  if (!isAdmin) product.status = 'pending';

  await product.save();

  if (product.stock <= product.lowStockThreshold) {
    await notificationService.createNotification({
      user: product.seller,
      type: 'low_stock',
      title: 'Low stock alert',
      message: `${product.name} has only ${product.stock} units left.`,
      link: `/seller/products/${product._id}`,
    });
  }

  return product;
};

const removeProductImage = async (productId, sellerId, imagePublicId) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  if (product.seller.toString() !== sellerId.toString()) {
    throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
  }
  product.images = product.images.filter((img) => img.publicId !== imagePublicId);
  await product.save();
  await deleteFromCloudinary(imagePublicId);
  return product;
};

const deleteProduct = async (productId, sellerId, isAdmin) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  if (!isAdmin && product.seller.toString() !== sellerId.toString()) {
    throw Object.assign(new Error('Not authorized to delete this product'), { statusCode: 403 });
  }
  for (const img of product.images) {
    await deleteFromCloudinary(img.publicId);
  }
  await product.deleteOne();
  return true;
};

const getSellerProducts = async (sellerId, { status, page = 1, limit = 20 }) => {
  const filter = { seller: sellerId };
  if (status) filter.status = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);
  return { products, total, page: Number(page), pages: Math.ceil(total / limit) };
};

const addReview = async (productId, user, { rating, comment }) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  const already = product.reviews.find((r) => r.user.toString() === user._id.toString());
  if (already) {
    throw Object.assign(new Error('You have already reviewed this product'), { statusCode: 400 });
  }

  product.reviews.push({ user: user._id, name: user.name, rating, comment });
  product.numReviews = product.reviews.length;
  product.ratings = product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
  await product.save();

  await notificationService.createNotification({
    user: product.seller,
    type: 'review_added',
    title: 'New review received',
    message: `${user.name} left a ${rating}-star review on ${product.name}.`,
    link: `/seller/products/${product._id}`,
  });

  return product;
};

const updateReview = async (productId, userId, { rating, comment }) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  const review = product.reviews.find((r) => r.user.toString() === userId.toString());
  if (!review) throw Object.assign(new Error('Review not found'), { statusCode: 404 });

  review.rating = rating ?? review.rating;
  review.comment = comment ?? review.comment;
  product.ratings = product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
  await product.save();
  return product;
};

const deleteReview = async (productId, userId, isAdmin) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  const review = product.reviews.find((r) => r.user.toString() === userId.toString());
  if (!review && !isAdmin) throw Object.assign(new Error('Review not found'), { statusCode: 404 });

  product.reviews = product.reviews.filter((r) => r.user.toString() !== userId.toString());
  product.numReviews = product.reviews.length;
  product.ratings =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;
  await product.save();
  return product;
};

// ---------- Admin ----------

const getPendingProducts = async () => {
  return Product.find({ status: 'pending' }).populate('seller', 'name email').populate('category', 'name');
};

const setProductApproval = async (productId, status) => {
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  product.status = status;
  await product.save();

  if (status === 'approved') {
    await notificationService.createNotification({
      user: product.seller,
      type: 'product_approved',
      title: 'Product approved',
      message: `Your product "${product.name}" is now live on the marketplace.`,
      link: `/products/${product.slug}`,
    });
  }
  return product;
};

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  removeProductImage,
  deleteProduct,
  getSellerProducts,
  addReview,
  updateReview,
  deleteReview,
  getPendingProducts,
  setProductApproval,
};
