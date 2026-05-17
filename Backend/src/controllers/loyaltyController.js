const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { asyncHandler } = require("../utils/asyncHandler");
const { formatLoyalty, formatTransaction } = require("../utils/formatters");
const { Transaction } = require("../models/Transaction");
const { createNotification, createTransaction } = require("../services/activityService");

const getSummaryHandler = asyncHandler(async (req, res) => {
  const wallet = await LoyaltyWallet.findOne({ userId: req.user._id });
  res.json(formatLoyalty(wallet));
});

const getTransactionsHandler = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ userId: req.user._id }).sort({
    createdAt: -1,
  });

  res.json(transactions.map(formatTransaction));
});

const scanHandler = asyncHandler(async (req, res) => {
  const wallet = await LoyaltyWallet.findOne({ userId: req.user._id });
  wallet.pointsBalance += wallet.scanBonus;
  wallet.monthlyEarned += wallet.scanBonus;
  await wallet.save();

  await createTransaction({
    userId: req.user._id,
    title: "QR Scan Bonus",
    type: "scan",
    points: wallet.scanBonus,
    status: "earned",
  });

  await createNotification({
    userId: req.user._id,
    title: "QR bonus added",
    body: `${wallet.scanBonus} bonus points were added to your wallet.`,
  });

  res.json({
    success: true,
    message: "QR scan bonus applied.",
    loyalty: formatLoyalty(wallet),
  });
});

module.exports = {
  getSummaryHandler,
  getTransactionsHandler,
  scanHandler,
};
