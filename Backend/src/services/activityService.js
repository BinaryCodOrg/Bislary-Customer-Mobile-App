const { Notification } = require("../models/Notification");
const { Transaction } = require("../models/Transaction");

async function createTransaction(payload) {
  return Transaction.create(payload);
}

async function createNotification(payload) {
  return Notification.create(payload);
}

module.exports = {
  createTransaction,
  createNotification,
};
