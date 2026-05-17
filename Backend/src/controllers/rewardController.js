const { param } = require("express-validator");

const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { Reward } = require("../models/Reward");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const {
  formatLoyalty,
  formatNotification,
  formatReward,
  formatTransaction,
} = require("../utils/formatters");
const { createNotification, createTransaction } = require("../services/activityService");
const { Notification } = require("../models/Notification");
const { Transaction } = require("../models/Transaction");

const redeemValidation = [
  param("rewardId").trim().notEmpty().withMessage("Reward id is required"),
];

const getRewardsHandler = asyncHandler(async (req, res) => {
  const rewards = await Reward.find({ active: true }).sort({ createdAt: 1 });
  res.json(rewards.map(formatReward));
});

const redeemRewardHandler = asyncHandler(async (req, res) => {
  const reward = await Reward.findById(req.params.rewardId);
  const wallet = await LoyaltyWallet.findOne({ userId: req.user._id });

  if (!reward) {
    throw new ApiError(404, "Reward not found");
  }

  if (wallet.pointsBalance < reward.pointsCost) {
    throw new ApiError(400, "Not enough points to redeem this reward");
  }

  wallet.pointsBalance -= reward.pointsCost;
  await wallet.save();

  const transaction = await createTransaction({
    userId: req.user._id,
    title: reward.title,
    type: "redeem",
    points: -reward.pointsCost,
    quantity: 1,
    status: "redeemed",
  });

  const notification = await createNotification({
    userId: req.user._id,
    title: "Reward redeemed",
    body: `${reward.title} has been redeemed successfully.`,
  });

  res.json({
    success: true,
    rewardId: reward._id.toString(),
    message: "Reward redeemed successfully.",
    loyalty: formatLoyalty(wallet),
    transaction: formatTransaction(transaction),
    notification: formatNotification(notification),
  });
});

module.exports = {
  redeemValidation,
  getRewardsHandler,
  redeemRewardHandler,
};
