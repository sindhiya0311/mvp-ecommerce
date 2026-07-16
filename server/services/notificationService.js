const Notification = require('../models/Notification');

const createNotification = async ({ user, type, title, message, link = '' }) => {
  return Notification.create({ user, type, title, message, link });
};

const getUserNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const skip = (Number(page) - 1) * Number(limit);
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ user: userId }).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Notification.countDocuments({ user: userId }),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);
  return { notifications, total, unreadCount, page: Number(page), pages: Math.ceil(total / limit) };
};

const markAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw Object.assign(new Error('Notification not found'), { statusCode: 404 });
  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
  return true;
};

module.exports = { createNotification, getUserNotifications, markAsRead, markAllAsRead };
