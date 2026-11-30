import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/notifications/me
export const getMyNotifications = asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  res.json({
    notifications,
    unreadCount,
  });
});

// PATCH /api/notifications/:id/read
export const markNotificationAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!notification) {
    res.status(404);
    throw new Error('Notification introuvable');
  }

  notification.isRead = true;
  await notification.save();

  res.json(notification);
});

// PATCH /api/notifications/read-all
export const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );

  res.json({ message: 'Toutes les notifications ont été marquées comme lues' });
});
