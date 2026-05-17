const express = require("express");

const {
  getNotificationsHandler,
  markNotificationReadHandler,
} = require("../controllers/notificationController");

const notificationRouter = express.Router();

notificationRouter.get("/", getNotificationsHandler);
notificationRouter.patch("/:id/read", markNotificationReadHandler);

module.exports = {
  notificationRouter,
};
