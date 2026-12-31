const { POINTS_PER_BOTTLE } = require("../constants/orders");
const { BottleOrder } = require("../models/BottleOrder");
const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { ApiError } = require("../utils/ApiError");
const {
  createNotification,
  createTransaction,
} = require("./activityService");
const { rewardReferralOnFirstOrderDelivery } = require("./referralService");

async function markOrderDelivered(orderId) {
  const order = await BottleOrder.findById(orderId);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (order.status === "cancelled") {
    throw new ApiError(400, "Cancelled orders cannot be delivered.");
  }

  if (order.status === "delivered" && order.pointsAwarded) {
    return { order, alreadyDelivered: true };
  }

  if (order.status !== "delivered") {
    order.status = "delivered";
    order.etaLabel = "Delivered";
  }

  const results = {
    order,
    alreadyDelivered: false,
    loyalty: null,
    transaction: null,
    notifications: [],
    referral: null,
  };

  if (!order.pointsAwarded) {
    const earnedPoints = order.quantity * POINTS_PER_BOTTLE;
    const wallet = await LoyaltyWallet.findOne({ userId: order.userId });

    if (!wallet) {
      throw new ApiError(500, "Loyalty wallet not found");
    }

    wallet.pointsBalance += earnedPoints;
    wallet.monthlyEarned += earnedPoints;
    await wallet.save();

    const transaction = await createTransaction({
      userId: order.userId,
      title: "19L Bottle Purchase",
      type: "purchase",
      points: earnedPoints,
      quantity: order.quantity,
      status: "earned",
    });

    const notification = await createNotification({
      userId: order.userId,
      title: "Order delivered",
      body: `Your order was delivered. ${earnedPoints} points were added to your wallet.`,
      orderId: order._id,
      type: "order_status",
    });

    order.pointsAwarded = true;
    results.loyalty = wallet;
    results.transaction = transaction;
    results.notifications.push(notification);

    const referralResult = await rewardReferralOnFirstOrderDelivery(
      order.userId,
      order._id,
    );
    if (referralResult) {
      results.referral = referralResult;
      results.notifications.push(...(referralResult.notifications || []));
    }
  }

  await order.save();
  return results;
}

module.exports = {
  markOrderDelivered,
};