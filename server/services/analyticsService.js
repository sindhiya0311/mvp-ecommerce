const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const mongoose = require('mongoose');

// ---------- Seller Analytics ----------

const getSellerDashboard = async (sellerId) => {
  const sellerObjId = new mongoose.Types.ObjectId(sellerId);

  const [revenueAgg, orderCountAgg, productStats, monthlyAgg, topProducts, lowStock, customerCount] =
    await Promise.all([
      Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': sellerObjId, 'items.itemStatus': { $ne: 'cancelled' } } },
        { $group: { _id: null, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
      ]),
      Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': sellerObjId } },
        { $group: { _id: '$_id' } },
        { $count: 'count' },
      ]),
      Product.aggregate([
        { $match: { seller: sellerObjId } },
        {
          $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          },
        },
      ]),
      Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': sellerObjId, 'items.itemStatus': { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
            orders: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': sellerObjId, 'items.itemStatus': { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            unitsSold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
      ]),
      Product.find({ seller: sellerId, $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
        .select('name stock lowStockThreshold images')
        .limit(10),
      Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': sellerObjId } },
        { $group: { _id: '$buyer' } },
        { $count: 'count' },
      ]),
    ]);

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  return {
    revenue: revenueAgg[0]?.revenue || 0,
    totalOrders: orderCountAgg[0]?.count || 0,
    totalProducts: productStats[0]?.totalProducts || 0,
    approvedProducts: productStats[0]?.approved || 0,
    pendingProducts: productStats[0]?.pending || 0,
    totalCustomers: customerCount[0]?.count || 0,
    monthlyChart: monthlyAgg.map((m) => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      revenue: Math.round(m.revenue * 100) / 100,
      orders: m.orders,
    })),
    topProducts,
    lowStockProducts: lowStock,
  };
};

// ---------- Admin Analytics ----------

const getAdminDashboard = async () => {
  const [
    revenueAgg,
    totalOrders,
    totalUsers,
    totalSellers,
    totalBuyers,
    totalProducts,
    pendingSellers,
    pendingProducts,
    monthlyAgg,
    topSellers,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$pricing.grandTotal' } } },
    ]),
    Order.countDocuments(),
    User.countDocuments(),
    User.countDocuments({ role: 'seller' }),
    User.countDocuments({ role: 'buyer' }),
    Product.countDocuments(),
    User.countDocuments({ role: 'seller', 'sellerProfile.approvalStatus': 'pending' }),
    Product.countDocuments({ status: 'pending' }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$pricing.grandTotal' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Order.aggregate([
      { $unwind: '$items' },
      { $match: { 'items.itemStatus': { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$items.seller',
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          unitsSold: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'seller' } },
      { $unwind: '$seller' },
      {
        $project: {
          revenue: 1,
          unitsSold: 1,
          name: '$seller.name',
          storeName: '$seller.sellerProfile.storeName',
        },
      },
    ]),
  ]);

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  return {
    revenue: revenueAgg[0]?.revenue || 0,
    totalOrders,
    totalUsers,
    totalSellers,
    totalBuyers,
    totalProducts,
    pendingSellers,
    pendingProducts,
    monthlyChart: monthlyAgg.map((m) => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      revenue: Math.round(m.revenue * 100) / 100,
      orders: m.orders,
    })),
    topSellers,
  };
};

module.exports = { getSellerDashboard, getAdminDashboard };
