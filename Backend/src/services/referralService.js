const { REFERRER_FIRST_ORDER_POINTS } = require("../constants/referrals");
const { BottleOrder } = require("../models/BottleOrder");
const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { Referral } = require("../models/Referral");
const { User } = require("../models/User");
const { ApiError } = require("../utils/ApiError");
const {
  createNotification,
  createTransaction,
} = require("./activityService");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function findUserByReferralCode(referralCode) {
  const normalized = String(referralCode).trim();
  return User.findOne({
    referralCode: new RegExp(`^${escapeRegex(normalized)}$`, "i"),
  });
}

async function linkReferralForUser(referredUser, referralCode) {
  const referrer = await findUserByReferralCode(referralCode);

  if (!referrer) {
    throw new ApiError(404, "Referral code is invalid");
  }

  if (referrer._id.toString() === referredUser._id.toString()) {
    throw new ApiError(400, "You cannot use your own referral code");
  }

  const existingOrders = await BottleOrder.countDocuments({
    userId: referredUser._id,
  });
  if (existingOrders > 0) {
    throw new ApiError(
      400,
      "Add a referral code before your first order to link your account.",
    );
  }

  const existing = await Referral.findOne({ referredUserId: referredUser._id });
  if (existing) {
    throw new ApiError(
      400,
      existing.referralCode.toUpperCase() === referrer.referralCode.toUpperCase()
        ? "You have already linked this referral code."
        : "This account has already linked a referral code.",
    );
  }

  let referral;
  try {
    referral = await Referral.create({
      referrerUserId: referrer._id,
      referredUserId: referredUser._id,
      referredPhone: referredUser.phone,
      referralCode: referrer.referralCode,
      status: "pending",
      referrerRewardPoints: REFERRER_FIRST_ORDER_POINTS,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(400, "This referral code is already linked to your account.");
    }
    throw error;
  }

  await createNotification({
    userId: referrer._id,
    title: "Friend linked your code",
    body: `${referredUser.phone} linked your referral code. You will earn ${REFERRER_FIRST_ORDER_POINTS} points when they place their first order.`,
  });

  await createNotification({
    userId: referredUser._id,
    title: "Referral linked",
    body: `You linked ${referrer.name || "a friend"}'s code. Place your first order to complete the referral.`,
  });

  return { referral, referrer };
}

async function rewardReferrerOnReferredUserOrder(referredUserId, orderId) {
  const referral = await Referral.findOne({
    referredUserId,
    status: "pending",
  });

  if (!referral) {
    return null;
  }

  const orderCount = await BottleOrder.countDocuments({ userId: referredUserId });
  if (orderCount !== 1) {
    return null;
  }

  const referrerWallet = await LoyaltyWallet.findOne({
    userId: referral.referrerUserId,
  });
  if (!referrerWallet) {
    return null;
  }

  const points = referral.referrerRewardPoints || REFERRER_FIRST_ORDER_POINTS;
  referrerWallet.pointsBalance += points;
  referrerWallet.monthlyEarned += points;
  await referrerWallet.save();

  referral.status = "rewarded";
  referral.firstOrderAt = new Date();
  referral.rewardedAt = new Date();
  await referral.save();

  const referredUser = await User.findById(referredUserId);

  await createTransaction({
    userId: referral.referrerUserId,
    title: "Refer a Friend Bonus",
    type: "referral",
    points,
    status: "earned",
  });

  await createNotification({
    userId: referral.referrerUserId,
    title: "Referral reward earned",
    body: `${referredUser?.phone || "Your friend"} placed their first order. ${points} points were added.`,
  });

  return { referral, points, referrerUserId: referral.referrerUserId };
}

async function buildReferralSummaryForUser(user) {
  const asReferrerRows = await Referral.find({ referrerUserId: user._id })
    .sort({ createdAt: -1 })
    .populate("referredUserId", "name phone");

  const asReferred = await Referral.findOne({ referredUserId: user._id }).populate(
    "referrerUserId",
    "name phone referralCode",
  );

  const referredList = asReferrerRows.map((row) => ({
    id: row._id.toString(),
    referredPhone: row.referredPhone,
    referredName: row.referredUserId?.name || null,
    referralCode: row.referralCode,
    status: row.status,
    hasOrdered: row.status === "rewarded",
    linkedAt: row.createdAt,
    firstOrderAt: row.firstOrderAt,
    rewardedAt: row.rewardedAt,
    referrerRewardPoints: row.referrerRewardPoints,
  }));

  const orderedCount = referredList.filter((item) => item.hasOrdered).length;

  return {
    referralCode: user.referralCode,
    asReferrer: {
      totalLinked: referredList.length,
      orderedCount,
      pendingCount: referredList.length - orderedCount,
      totalPointsEarned: referredList
        .filter((item) => item.hasOrdered)
        .reduce((sum, item) => sum + (item.referrerRewardPoints || 0), 0),
      referrals: referredList,
    },
    asReferred: asReferred
      ? {
          linked: true,
          referralCode: asReferred.referralCode,
          referrerName: asReferred.referrerUserId?.name || null,
          referrerPhone: asReferred.referrerUserId?.phone || null,
          status: asReferred.status,
          hasOrdered: asReferred.status === "rewarded",
          linkedAt: asReferred.createdAt,
          firstOrderAt: asReferred.firstOrderAt,
        }
      : {
          linked: false,
        },
  };
}

module.exports = {
  linkReferralForUser,
  rewardReferrerOnReferredUserOrder,
  buildReferralSummaryForUser,
};