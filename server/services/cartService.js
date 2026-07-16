const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const getCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name images price finalPrice stock status isActive slug seller',
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

const computeTotals = (cart) => {
  const subtotal = cart.items.reduce((sum, item) => {
    const price = item.product?.finalPrice ?? item.priceAtAdd;
    return sum + price * item.quantity;
  }, 0);
  const couponDiscount = cart.coupon?.discountPercent
    ? Math.round(((subtotal * cart.coupon.discountPercent) / 100) * 100) / 100
    : 0;
  const taxableAmount = subtotal - couponDiscount;
  const tax = Math.round(taxableAmount * 0.08 * 100) / 100; // 8% tax
  const shipping = subtotal > 0 && subtotal < 50 ? 5.99 : 0;
  const grandTotal = Math.round((taxableAmount + tax + shipping) * 100) / 100;
  return { subtotal: round2(subtotal), tax, shipping, couponDiscount, grandTotal };
};

const round2 = (n) => Math.round(n * 100) / 100;

const addToCart = async (userId, productId, quantity = 1) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive || product.status !== 'approved') {
    throw Object.assign(new Error('Product not available'), { statusCode: 404 });
  }
  if (product.stock < quantity) {
    throw Object.assign(new Error(`Only ${product.stock} units in stock`), { statusCode: 400 });
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = new Cart({ user: userId, items: [] });

  const existingItem = cart.items.find((item) => item.product.toString() === productId);
  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (newQty > product.stock) {
      throw Object.assign(new Error(`Only ${product.stock} units in stock`), { statusCode: 400 });
    }
    existingItem.quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity, priceAtAdd: product.finalPrice });
  }

  await cart.save();
  return getCart(userId);
};

const updateCartItem = async (userId, itemId, quantity) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw Object.assign(new Error('Cart not found'), { statusCode: 404 });

  const item = cart.items.id(itemId);
  if (!item) throw Object.assign(new Error('Cart item not found'), { statusCode: 404 });

  const product = await Product.findById(item.product);
  if (quantity > product.stock) {
    throw Object.assign(new Error(`Only ${product.stock} units in stock`), { statusCode: 400 });
  }
  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  return getCart(userId);
};

const removeCartItem = async (userId, itemId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw Object.assign(new Error('Cart not found'), { statusCode: 404 });
  cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
  await cart.save();
  return getCart(userId);
};

const clearCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (cart) {
    cart.items = [];
    cart.coupon = { code: null, discountPercent: 0 };
    await cart.save();
  }
  return getCart(userId);
};

const applyCoupon = async (userId, code) => {
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) throw Object.assign(new Error('Invalid or expired coupon code'), { statusCode: 400 });
  if (coupon.expiresAt < new Date()) {
    throw Object.assign(new Error('This coupon has expired'), { statusCode: 400 });
  }
  if (coupon.usedCount >= coupon.maxUses) {
    throw Object.assign(new Error('This coupon has reached its usage limit'), { statusCode: 400 });
  }

  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw Object.assign(new Error('Your cart is empty'), { statusCode: 400 });
  }

  const totals = computeTotals(cart);
  if (totals.subtotal < coupon.minOrderValue) {
    throw Object.assign(
      new Error(`This coupon requires a minimum order of $${coupon.minOrderValue}`),
      { statusCode: 400 }
    );
  }

  cart.coupon = { code: coupon.code, discountPercent: coupon.discountPercent };
  await cart.save();
  return getCart(userId);
};

const removeCoupon = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (cart) {
    cart.coupon = { code: null, discountPercent: 0 };
    await cart.save();
  }
  return getCart(userId);
};

module.exports = {
  getCart,
  computeTotals,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
};
