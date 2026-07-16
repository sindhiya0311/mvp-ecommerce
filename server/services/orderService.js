const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const generateOrderNumber = require('../utils/generateOrderNumber');
const notificationService = require('./notificationService');
const cartService = require('./cartService');

// Simulated payment gateway. No real payment processor is involved.
const simulatePayment = (method, cardDetails = {}) => {
  if (method === 'cod') {
    return { status: 'pending', transactionId: `COD-${Date.now()}` };
  }

  if (method === 'card') {
    // Simulate failure for a "test decline" card number, success otherwise
    const cardNumber = (cardDetails.cardNumber || '').replace(/\s/g, '');
    if (cardNumber.endsWith('0000')) {
      return { status: 'failed', transactionId: null };
    }
    return { status: 'paid', transactionId: `TXN-CARD-${Date.now()}` };
  }

  if (method === 'upi') {
    const upiId = cardDetails.upiId || '';
    if (upiId.startsWith('fail@')) {
      return { status: 'failed', transactionId: null };
    }
    return { status: 'paid', transactionId: `TXN-UPI-${Date.now()}` };
  }

  return { status: 'failed', transactionId: null };
};

const placeOrder = async (userId, { addressId, address, paymentMethod, cardDetails }) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw Object.assign(new Error('Your cart is empty'), { statusCode: 400 });
  }

  // Verify stock for all items and lock in current price
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive || product.status !== 'approved') {
      throw Object.assign(new Error(`${product?.name || 'A product'} is no longer available`), {
        statusCode: 400,
      });
    }
    if (product.stock < item.quantity) {
      throw Object.assign(new Error(`Only ${product.stock} units of ${product.name} left in stock`), {
        statusCode: 400,
      });
    }
  }

  const totals = cartService.computeTotals(cart);

  const paymentResult = simulatePayment(paymentMethod, cardDetails);
  if (paymentMethod !== 'cod' && paymentResult.status === 'failed') {
    const err = new Error('Payment failed. Please check your details and try again.');
    err.statusCode = 402;
    err.paymentFailed = true;
    throw err;
  }

  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    seller: item.product.seller,
    name: item.product.name,
    image: item.product.images?.[0]?.url || '',
    price: item.product.finalPrice,
    quantity: item.quantity,
  }));

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    buyer: userId,
    items: orderItems,
    shippingAddress: address,
    payment: {
      method: paymentMethod,
      status: paymentResult.status,
      transactionId: paymentResult.transactionId || '',
      paidAt: paymentResult.status === 'paid' ? new Date() : undefined,
    },
    pricing: {
      subtotal: totals.subtotal,
      tax: totals.tax,
      shipping: totals.shipping,
      couponDiscount: totals.couponDiscount,
      grandTotal: totals.grandTotal,
    },
    couponApplied: cart.coupon?.code || null,
    statusHistory: [{ status: 'placed', note: 'Order placed successfully' }],
  });

  // Decrement stock
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    const updated = await Product.findById(item.product._id);
    if (updated.stock <= updated.lowStockThreshold) {
      await notificationService.createNotification({
        user: updated.seller,
        type: 'low_stock',
        title: 'Low stock alert',
        message: `${updated.name} has only ${updated.stock} units left.`,
        link: `/seller/products/${updated._id}`,
      });
    }
  }

  // Bump coupon usage
  if (cart.coupon?.code) {
    await Coupon.findOneAndUpdate({ code: cart.coupon.code }, { $inc: { usedCount: 1 } });
    await notificationService.createNotification({
      user: userId,
      type: 'coupon_applied',
      title: 'Coupon applied',
      message: `Coupon ${cart.coupon.code} saved you $${totals.couponDiscount.toFixed(2)}.`,
    });
  }

  // Clear the cart
  cart.items = [];
  cart.coupon = { code: null, discountPercent: 0 };
  await cart.save();

  await notificationService.createNotification({
    user: userId,
    type: 'order_placed',
    title: 'Order placed',
    message: `Your order ${order.orderNumber} has been placed successfully.`,
    link: `/orders/${order._id}`,
  });

  return order;
};

const getMyOrders = async (userId, { page = 1, limit = 10, status }) => {
  const filter = { buyer: userId };
  if (status) filter.orderStatus = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(filter),
  ]);
  return { orders, total, page: Number(page), pages: Math.ceil(total / limit) };
};

const getOrderById = async (orderId, user) => {
  const order = await Order.findById(orderId).populate('buyer', 'name email');
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });

  const isOwner = order.buyer._id.toString() === user._id.toString();
  const isSeller = order.items.some((item) => item.seller.toString() === user._id.toString());
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isSeller && !isAdmin) {
    throw Object.assign(new Error('Not authorized to view this order'), { statusCode: 403 });
  }
  return order;
};

const cancelOrder = async (orderId, userId, reason) => {
  const order = await Order.findById(orderId);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  if (order.buyer.toString() !== userId.toString()) {
    throw Object.assign(new Error('Not authorized to cancel this order'), { statusCode: 403 });
  }
  if (['shipped', 'delivered', 'cancelled'].includes(order.orderStatus)) {
    throw Object.assign(new Error(`Cannot cancel an order that is already ${order.orderStatus}`), {
      statusCode: 400,
    });
  }

  order.orderStatus = 'cancelled';
  order.cancellation = { isCancelled: true, reason: reason || 'Cancelled by customer', cancelledAt: new Date() };
  order.items.forEach((item) => (item.itemStatus = 'cancelled'));
  order.statusHistory.push({ status: 'cancelled', note: reason || 'Cancelled by customer' });
  await order.save();

  // Restock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  await notificationService.createNotification({
    user: userId,
    type: 'order_cancelled',
    title: 'Order cancelled',
    message: `Your order ${order.orderNumber} has been cancelled.`,
    link: `/orders/${order._id}`,
  });

  return order;
};

// ---------- Seller ----------

const getSellerOrders = async (sellerId, { page = 1, limit = 20, status }) => {
  const filter = { 'items.seller': sellerId };
  if (status) filter['items.itemStatus'] = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('buyer', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(filter),
  ]);
  return { orders, total, page: Number(page), pages: Math.ceil(total / limit) };
};

const updateItemStatus = async (orderId, sellerId, productId, itemStatus) => {
  const order = await Order.findById(orderId);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });

  const item = order.items.find(
    (i) => i.product.toString() === productId && i.seller.toString() === sellerId.toString()
  );
  if (!item) throw Object.assign(new Error('Order item not found for this seller'), { statusCode: 404 });

  item.itemStatus = itemStatus;

  // If all items share the same status, update the overall order status
  const allStatuses = order.items.map((i) => i.itemStatus);
  if (allStatuses.every((s) => s === 'delivered')) order.orderStatus = 'delivered';
  else if (allStatuses.every((s) => s === 'shipped' || s === 'delivered')) order.orderStatus = 'shipped';
  else if (allStatuses.some((s) => s === 'processing')) order.orderStatus = 'processing';

  order.statusHistory.push({ status: itemStatus, note: `Item status updated to ${itemStatus}` });
  await order.save();

  if (itemStatus === 'delivered') {
    await notificationService.createNotification({
      user: order.buyer,
      type: 'order_delivered',
      title: 'Order delivered',
      message: `Your order ${order.orderNumber} has been delivered.`,
      link: `/orders/${order._id}`,
    });
  }

  return order;
};

// ---------- Admin ----------

const getAllOrders = async ({ page = 1, limit = 20, status }) => {
  const filter = {};
  if (status) filter.orderStatus = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('buyer', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(filter),
  ]);
  return { orders, total, page: Number(page), pages: Math.ceil(total / limit) };
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getSellerOrders,
  updateItemStatus,
  getAllOrders,
};
