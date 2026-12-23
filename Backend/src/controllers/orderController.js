const { body } = require("express-validator");

const { BottleOrder } = require("../models/BottleOrder");
const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { asyncHandler } = require("../utils/asyncHandler");
const {
  formatBottleOrder,
  formatLoyalty,
  formatNotification,
  formatTransaction,
} = require("../utils/formatters");
const {
  createNotification,
  createTransaction,
} = require("../services/activityService");
const { rewardReferrerOnReferredUserOrder } = require("../services/referralService");

const createBottleOrderValidation = [
  body("quantity")
    .isInt({ min: 1, max: 20 })
    .withMessage("Quantity must be between 1 and 20"),
  body("address").optional().trim(),
  body("orderType").optional().trim(),
];

const createBottleOrderHandler = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  const address = req.body.address || req.user.address;
  const earnedPoints = 1 * 10;

  const order = await BottleOrder.create({
    userId: req.user._id,
    productType: "19L Bottle",
    quantity,
    addressSnapshot: address,
    status: "confirmed",
    etaLabel: "Today",
  });

  const wallet = await LoyaltyWallet.findOne({ userId: req.user._id });
  wallet.pointsBalance += earnedPoints;
  wallet.monthlyEarned += earnedPoints;
  await wallet.save();

  const transaction = await createTransaction({
    userId: req.user._id,
    title: "19L Bottle Purchase",
    type: "purchase",
    points: earnedPoints,
    quantity,
    status: "earned",
  });

  const notification = await createNotification({
    userId: req.user._id,
    title: "Bottle order confirmed",
    body: `${quantity} ${req.body.orderType || "refill"} 19L bottle${quantity > 1 ? "s have" : " has"} been ordered successfully.`,
  });

  await rewardReferrerOnReferredUserOrder(req.user._id, order._id);

  res.status(201).json({
    success: true,
    message: "Bottle order created successfully.",
    order: formatBottleOrder(order),
    loyalty: formatLoyalty(wallet),
    transaction: formatTransaction(transaction),
    notification: formatNotification(notification),
  });
});

const getRecentOrdersHandler = asyncHandler(async (req, res) => {
  const orders = await BottleOrder.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(10);

  res.json(orders.map(formatBottleOrder));
});

module.exports = {
  createBottleOrderValidation,
  createBottleOrderHandler,
  getRecentOrdersHandler,
};
