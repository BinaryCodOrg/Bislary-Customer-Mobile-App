const { Notification } = require("../models/Notification");
const { Transaction } = require("../models/Transaction");
const { sendPushToUser } = require("./pushNotificationService");

async function createTransaction(payload) {
  return Transaction.create(payload);
}

async function createNotification(payload) {
  const notification = await Notification.create(payload);

  sendPushToUser(payload.userId, {
    title: payload.title,
    body: payload.body,
    data: {
      type: payload.type || "general",
      orderId: payload.orderId ? String(payload.orderId) : undefined,
      notificationId: notification._id.toString(),
    },
  }).catch((error) => {
    console.warn("[push] send failed:", error.message);
  });

  return notification;
}

module.exports = {
  createTransaction,
  createNotification,
};
