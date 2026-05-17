const express = require("express");

const {
  createBottleOrderHandler,
  createBottleOrderValidation,
  getRecentOrdersHandler,
} = require("../controllers/orderController");
const { validateRequest } = require("../middlewares/validateRequest");

const orderRouter = express.Router();

orderRouter.post("/bottles", createBottleOrderValidation, validateRequest, createBottleOrderHandler);
orderRouter.get("/recent", getRecentOrdersHandler);

module.exports = {
  orderRouter,
};
