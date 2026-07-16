const asyncHandler = require('express-async-handler');
const productService = require('../services/productService');

const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.getProducts(req.query);
  res.status(200).json({ success: true, data: result });
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);
  res.status(200).json({ success: true, data: { product } });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.user._id, req.body, req.files || []);
  res.status(201).json({ success: true, data: { product } });
});

const updateProduct = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const product = await productService.updateProduct(
    req.params.id,
    req.user._id,
    isAdmin,
    req.body,
    req.files || []
  );
  res.status(200).json({ success: true, data: { product } });
});

const removeProductImage = asyncHandler(async (req, res) => {
  const product = await productService.removeProductImage(req.params.id, req.user._id, req.params.publicId);
  res.status(200).json({ success: true, data: { product } });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id, req.user._id, req.user.role === 'admin');
  res.status(200).json({ success: true, message: 'Product deleted' });
});

const getSellerProducts = asyncHandler(async (req, res) => {
  const result = await productService.getSellerProducts(req.user._id, req.query);
  res.status(200).json({ success: true, data: result });
});

const addReview = asyncHandler(async (req, res) => {
  const product = await productService.addReview(req.params.id, req.user, req.body);
  res.status(201).json({ success: true, data: { product } });
});

const updateReview = asyncHandler(async (req, res) => {
  const product = await productService.updateReview(req.params.id, req.user._id, req.body);
  res.status(200).json({ success: true, data: { product } });
});

const deleteReview = asyncHandler(async (req, res) => {
  const product = await productService.deleteReview(req.params.id, req.user._id, req.user.role === 'admin');
  res.status(200).json({ success: true, data: { product } });
});

// Admin
const getPendingProducts = asyncHandler(async (req, res) => {
  const products = await productService.getPendingProducts();
  res.status(200).json({ success: true, data: { products } });
});

const setProductApproval = asyncHandler(async (req, res) => {
  const product = await productService.setProductApproval(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { product } });
});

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
