const { param } = require("express-validator");

const {
  FREE_REFILL_POINTS_COST,
  FREE_REFILL_REWARD_SLUG,
} = require("../constants/rewards");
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
const { ensureFreeRefillReward } = require("../services/rewardCatalogService");

const redeemValidation = [
  param("rewardId").trim().notEmpty().withMessage("Reward id is required"),
];

const getRewardsHandler = asyncHandler(async (req, res) => {
  await ensureFreeRefillReward();
  const rewards = await Reward.find({ active: true }).sort({ createdAt: 1 });
  res.json(rewards.map(formatReward));
});

const redeemRewardHandler = asyncHandler(async (req, res) => {
  await ensureFreeRefillReward();

  const reward = await Reward.findById(req.params.rewardId);
  const wallet = await LoyaltyWallet.findOne({ userId: req.user._id });

  if (!wallet) {
    throw new ApiError(500, "Loyalty wallet not found");
  }

  if (!reward || !reward.active) {
    throw new ApiError(404, "Reward not found");
  }

  if (wallet.pointsBalance < reward.pointsCost) {
    throw new ApiError(
      400,
      `You need ${reward.pointsCost} points to redeem this reward.`,
    );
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

  const isFreeRefill =
    reward.slug === FREE_REFILL_REWARD_SLUG ||
    reward.pointsCost === FREE_REFILL_POINTS_COST;

  const userMessage = isFreeRefill
    ? "You redeemed 1 free refill."
    : `${reward.title} redeemed.`;

  const notificationBody = isFreeRefill
    ? `You redeemed 1 free refill. ${reward.pointsCost} points were deducted from your account.`
    : `${reward.title} redeemed. ${reward.pointsCost} points were deducted from your account.`;

  const notification = await createNotification({
    userId: req.user._id,
    title: "Reward redeemed",
    body: notificationBody,
  });

  res.json({
    success: true,
    rewardId: reward._id.toString(),
    message: userMessage,
    celebrationTitle: isFreeRefill ? "Redeemed!" : "Reward redeemed!",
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