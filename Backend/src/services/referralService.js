const {
  REFERRED_FIRST_ORDER_POINTS,
  REFERRER_FIRST_ORDER_POINTS,
} = require("../constants/referrals");

const ALREADY_ATTACHED_REFERRAL_MESSAGE =
  "You have already attached a referral code.";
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
    status: { $ne: "cancelled" },
  });
  if (existingOrders > 0) {
    throw new ApiError(
      400,
      "Referral codes must be added before your first order. You have already placed an order on this account.",
    );
  }

  const existing = await Referral.findOne({ referredUserId: referredUser._id });
  if (existing) {
    throw new ApiError(400, ALREADY_ATTACHED_REFERRAL_MESSAGE);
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
      referredRewardPoints: REFERRED_FIRST_ORDER_POINTS,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(400, ALREADY_ATTACHED_REFERRAL_MESSAGE);
    }
    throw error;
  }

  await createNotification({
    userId: referrer._id,
    title: "Friend linked your code",
    body: `${referredUser.phone} linked your referral code. You will earn ${REFERRER_FIRST_ORDER_POINTS} points when their first order is delivered.`,
  });

  await createNotification({
    userId: referredUser._id,
    title: "Referral linked",
    body: `You linked ${referrer.name || "a friend"}'s code. You and your friend each earn ${REFERRED_FIRST_ORDER_POINTS} points when your first order is delivered.`,
  });

  return { referral, referrer };
}

async function rewardReferralOnFirstOrderDelivery(referredUserId, orderId) {
  const referral = await Referral.findOne({
    referredUserId,
    status: "pending",
  });

  if (!referral) {
    return null;
  }

  const deliveredCount = await BottleOrder.countDocuments({
    userId: referredUserId,
    status: "delivered",
  });

  if (deliveredCount !== 1) {
    return null;
  }

  const referrerWallet = await LoyaltyWallet.findOne({
    userId: referral.referrerUserId,
  });
  const referredWallet = await LoyaltyWallet.findOne({
    userId: referredUserId,
  });

  if (!referrerWallet || !referredWallet) {
    return null;
  }

  const referrerPoints =
    referral.referrerRewardPoints || REFERRER_FIRST_ORDER_POINTS;
  const referredPoints =
    referral.referredRewardPoints || REFERRED_FIRST_ORDER_POINTS;

  referrerWallet.pointsBalance += referrerPoints;
  referrerWallet.monthlyEarned += referrerPoints;
  await referrerWallet.save();

  referredWallet.pointsBalance += referredPoints;
  referredWallet.monthlyEarned += referredPoints;
  await referredWallet.save();

  referral.status = "rewarded";
  referral.firstOrderAt = new Date();
  referral.rewardedAt = new Date();
  await referral.save();

  const referredUser = await User.findById(referredUserId);

  await createTransaction({
    userId: referral.referrerUserId,
    title: "Refer a Friend Bonus",
    type: "referral",
    points: referrerPoints,
    status: "earned",
  });

  await createTransaction({
    userId: referredUserId,
    title: "Referral Welcome Bonus",
    type: "referral",
    points: referredPoints,
    status: "earned",
  });

  const notifications = [];

  notifications.push(
    await createNotification({
      userId: referral.referrerUserId,
      title: "Referral reward earned",
      body: `${referredUser?.phone || "Your friend"}'s first order was delivered. ${referrerPoints} points were added.`,
    }),
  );

  notifications.push(
    await createNotification({
      userId: referredUserId,
      title: "Referral reward earned",
      body: `Your first order was delivered. ${referredPoints} referral points were added.`,
    }),
  );

  return {
    referral,
    referrerPoints,
    referredPoints,
    referrerUserId: referral.referrerUserId,
    notifications,
  };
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
    referredRewardPoints: row.referredRewardPoints,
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
  rewardReferralOnFirstOrderDelivery,
  buildReferralSummaryForUser,
};