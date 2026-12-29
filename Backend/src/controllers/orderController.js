const { body, param } = require("express-validator");

const { env } = require("../config/env");
const { CANCELLABLE_ORDER_STATUSES } = require("../constants/orders");
const { BottleOrder } = require("../models/BottleOrder");
const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const {
  formatBottleOrder,
  formatLoyalty,
  formatNotification,
  formatTransaction,
} = require("../utils/formatters");
const { formatAdminOrder } = require("../utils/adminFormatters");
const { createNotification } = require("../services/activityService");
const { publishAdminEvent } = require("../services/adminEventBus");
const { notifyOrderCreated } = require("../services/adminOrderService");
const { getShopPricing } = require("../services/pricingService");
const { markOrderDelivered } = require("../services/orderFulfillmentService");

const createBottleOrderValidation = [
  body("quantity")
    .isInt({ min: 1, max: 20 })
    .withMessage("Quantity must be between 1 and 20"),
  body("address").optional().trim(),
  body("orderType").optional().trim(),
];

const orderIdValidation = [
  param("orderId").trim().notEmpty().withMessage("Order id is required"),
];

const createBottleOrderHandler = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  const orderType = req.body.orderType === "new" ? "new" : "refill";
  const bodyAddress = String(req.body.address || "").trim();
  const address =
    bodyAddress ||
    String(req.user.address || "").trim() ||
    [req.user.addressLine, req.user.deliverySociety].filter(Boolean).join(", ");

  const customerNameSnapshot = String(req.user.name || "").trim();

  const order = await BottleOrder.create({
    userId: req.user._id,
    productType: "19L Bottle",
    orderType,
    quantity,
    addressSnapshot: address,
    customerNameSnapshot,
    status: "confirmed",
    etaLabel: "Pending",
    pointsAwarded: false,
  });

  await notifyOrderCreated(order, req.user);

  const notification = await createNotification({
    userId: req.user._id,
    title: "Bottle order confirmed",
    body: `${quantity} ${req.body.orderType || "refill"} 19L bottle${quantity > 1 ? "s have" : " has"} been ordered. Points are added when the order is delivered.`,
  });

  const response = {
    success: true,
    message:
      "Bottle order created successfully. Points will be added when your order is delivered.",
    order: formatBottleOrder(order),
    notification: formatNotification(notification),
  };

  if (env.autoDeliverOnCreate) {
    const delivery = await markOrderDelivered(order._id);
    const wallet = delivery.loyalty
      ? await LoyaltyWallet.findOne({ userId: req.user._id })
      : null;

    response.order = formatBottleOrder(delivery.order);
    response.loyalty = wallet ? formatLoyalty(wallet) : undefined;
    if (delivery.transaction) {
      response.transaction = formatTransaction(delivery.transaction);
    }
    response.message =
      "Bottle order placed and delivered. Points were added to your wallet.";
  }

  res.status(201).json(response);
});

const getRecentOrdersHandler = asyncHandler(async (req, res) => {
  const orders = await BottleOrder.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(10);

  res.json(orders.map(formatBottleOrder));
});

const cancelOrderHandler = asyncHandler(async (req, res) => {
  const order = await BottleOrder.findOne({
    _id: req.params.orderId,
    userId: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (!CANCELLABLE_ORDER_STATUSES.includes(order.status)) {
    throw new ApiError(
      400,
      "Only confirmed orders that are not yet out for delivery can be cancelled.",
    );
  }

  order.status = "cancelled";
  order.etaLabel = "Cancelled";
  await order.save();

  const pricing = await getShopPricing();
  publishAdminEvent(
    "order.updated",
    formatAdminOrder(order, req.user, pricing),
  );

  const notification = await createNotification({
    userId: req.user._id,
    title: "Order cancelled",
    body: `Your ${order.productType} order was cancelled successfully.`,
  });

  res.json({
    success: true,
    message: "Order cancelled successfully.",
    order: formatBottleOrder(order),
    notification: formatNotification(notification),
  });
});

const deliverOrderHandler = asyncHandler(async (req, res) => {
  const delivery = await markOrderDelivered(req.params.orderId);
  const wallet = await LoyaltyWallet.findOne({ userId: delivery.order.userId });

  res.json({
    success: true,
    message: delivery.alreadyDelivered
      ? "Order was already marked as delivered."
      : "Order marked as delivered and loyalty points were awarded.",
    order: formatBottleOrder(delivery.order),
    loyalty: wallet ? formatLoyalty(wallet) : undefined,
    transaction: delivery.transaction
      ? formatTransaction(delivery.transaction)
      : undefined,
  });
});

module.exports = {
  createBottleOrderValidation,
  orderIdValidation,
  createBottleOrderHandler,
  getRecentOrdersHandler,
  cancelOrderHandler,
  deliverOrderHandler,
};