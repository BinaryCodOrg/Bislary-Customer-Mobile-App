const { body } = require("express-validator");

const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { Referral } = require("../models/Referral");
const { User } = require("../models/User");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { createNotification, createTransaction } = require("../services/activityService");

const applyReferralValidation = [
  body("referralCode").trim().notEmpty().withMessage("Referral code is required"),
];

const getMyReferralHandler = asyncHandler(async (req, res) => {
  const referrals = await Referral.find({ referrerUserId: req.user._id }).sort({
    createdAt: -1,
  });

  const totalRewards = referrals
    .filter((item) => item.status === "rewarded")
    .reduce((sum, item) => sum + item.rewardPoints, 0);

  res.json({
    referralCode: req.user.referralCode,
    totalReferrals: referrals.length,
    successfulReferrals: referrals.filter((item) => item.status === "rewarded").length,
    rewardPoints: totalRewards,
    referrals: referrals.map((item) => ({
      id: item._id.toString(),
      referredPhone: item.referredPhone,
      status: item.status,
      rewardPoints: item.rewardPoints,
    })),
  });
});

const applyReferralHandler = asyncHandler(async (req, res) => {
  const { referralCode } = req.body;
  const referrer = await User.findOne({ referralCode });

  if (!referrer) {
    throw new ApiError(404, "Referral code is invalid");
  }

  if (referrer._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, "You cannot apply your own referral code");
  }

  const existing = await Referral.findOne({
    referredPhone: req.user.phone,
  });

  if (existing) {
    throw new ApiError(400, "A referral has already been applied for this account");
  }

  const referral = await Referral.create({
    referrerUserId: referrer._id,
    referredUserId: req.user._id,
    referredPhone: req.user.phone,
    status: "rewarded",
    rewardPoints: 50,
  });

  const referrerWallet = await LoyaltyWallet.findOne({ userId: referrer._id });
  referrerWallet.pointsBalance += 50;
  referrerWallet.monthlyEarned += 50;
  await referrerWallet.save();

  await createTransaction({
    userId: referrer._id,
    title: "Refer a Friend Bonus",
    type: "referral",
    points: 50,
    status: "earned",
  });

  await createNotification({
    userId: referrer._id,
    title: "Referral reward earned",
    body: `${req.user.phone} joined using your referral code. 50 points were added.`,
  });

  res.json({
    success: true,
    message: "Referral applied successfully.",
    referral: {
      id: referral._id.toString(),
      referredPhone: referral.referredPhone,
      status: referral.status,
      rewardPoints: referral.rewardPoints,
    },
  });
});

const shareReferralHandler = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    referralCode: req.user.referralCode,
    shareMessage: `Join Bislary Rewards with my referral code ${req.user.referralCode} and unlock bonus points.`,
  });
});

module.exports = {
  applyReferralValidation,
  getMyReferralHandler,
  applyReferralHandler,
  shareReferralHandler,
};
