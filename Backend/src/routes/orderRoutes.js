const express = require("express");

const {
  cancelOrderHandler,
  createBottleOrderHandler,
  createBottleOrderValidation,
  deliverOrderHandler,
  getRecentOrdersHandler,
  orderIdValidation,
} = require("../controllers/orderController");
const { requireAdminApiKey } = require("../middlewares/adminAuth");
const { validateRequest } = require("../middlewares/validateRequest");

const orderRouter = express.Router();

orderRouter.post(
  "/bottles",
  createBottleOrderValidation,
  validateRequest,
  createBottleOrderHandler,
);
orderRouter.get("/recent", getRecentOrdersHandler);
orderRouter.post(
  "/:orderId/cancel",
  orderIdValidation,
  validateRequest,
  cancelOrderHandler,
);
orderRouter.post(
  "/:orderId/deliver",
  requireAdminApiKey,
  orderIdValidation,
  validateRequest,
  deliverOrderHandler,
);

module.exports = {
  orderRouter,
};