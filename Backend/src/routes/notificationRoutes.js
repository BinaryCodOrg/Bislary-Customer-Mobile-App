const express = require("express");

const {
  getNotificationsHandler,
  markAllNotificationsReadHandler,
  markNotificationReadHandler,
} = require("../controllers/notificationController");

const notificationRouter = express.Router();

notificationRouter.get("/", getNotificationsHandler);
notificationRouter.patch("/read-all", markAllNotificationsReadHandler);
notificationRouter.patch("/:id/read", markNotificationReadHandler);

module.exports = {
  notificationRouter,
};
