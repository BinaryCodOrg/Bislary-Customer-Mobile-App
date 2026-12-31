const { Notification } = require("../models/Notification");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { formatNotification } = require("../utils/formatters");

const getNotificationsHandler = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id }).sort({
    createdAt: -1,
  });

  res.json(notifications.map(formatNotification));
});

const markAllNotificationsReadHandler = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user._id, read: false },
    { $set: { read: true } },
  );

  const notifications = await Notification.find({ userId: req.user._id }).sort({
    createdAt: -1,
  });

  res.json(notifications.map(formatNotification));
});

const markNotificationReadHandler = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  notification.read = true;
  await notification.save();

  res.json({
    success: true,
    notification: formatNotification(notification),
  });
});

module.exports = {
  getNotificationsHandler,
  markAllNotificationsReadHandler,
  markNotificationReadHandler,
};
