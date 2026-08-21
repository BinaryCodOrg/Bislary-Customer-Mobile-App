const { BottleOrder } = require("../models/BottleOrder");
const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { Notification } = require("../models/Notification");
const { Referral } = require("../models/Referral");
const { Reward } = require("../models/Reward");
const { Transaction } = require("../models/Transaction");
const { User } = require("../models/User");
const { createNotification, createTransaction } = require("./activityService");
const { ensureUser } = require("./userProvisionService");

async function ensureSeedData() {
  const rewardCount = await Reward.countDocuments();

  if (!rewardCount) {
    await Reward.insertMany([
      {
        title: "Free 19L Refill",
        subtitle: "Perfect for weekly refill customers",
        pointsCost: 100,
        icon: "water-outline",
        accent: "#ECEEFF",
      },
      {
        title: "Rs50 Discount",
        subtitle: "Apply on your next monthly order",
        pointsCost: 150,
        icon: "ticket-percent-outline",
        accent: "#EBFFF1",
      },
      {
        title: "1 Bottle Free",
        subtitle: "Unlock a complimentary bottle reward",
        pointsCost: 200,
        icon: "cup-water",
        accent: "#FFF3EA",
      },
    ]);
  }

  const user = await ensureUser("+91 98765 43210", {
    name: "Amit Kumar",
    address: "Home, Sector 14",
    avatarInitials: "AK",
    referralCode: "AMIT50",
    tier: "Silver",
    nextTier: "Gold",
    email: "test1@mail.com",
    phone: "+92 2322 332",
  });

  await LoyaltyWallet.findOneAndUpdate(
    { userId: user._id },
    {
      pointsBalance: 320,
      nextTierPoints: 500,
      monthlyEarned: 80,
      scanBonus: 15,
    },
  );

  const transactionCount = await Transaction.countDocuments({
    userId: user._id,
  });

  if (!transactionCount) {
    await Transaction.insertMany([
      {
        userId: user._id,
        title: "19L Bottle Purchase",
        type: "purchase",
        points: 10,
        quantity: 1,
        status: "earned",
        createdAt: new Date("2024-05-12T10:30:00"),
        updatedAt: new Date("2024-05-12T10:30:00"),
      },
      {
        userId: user._id,
        title: "Refer a Friend Bonus",
        type: "referral",
        points: 50,
        quantity: 1,
        status: "earned",
        createdAt: new Date("2024-05-10T18:10:00"),
        updatedAt: new Date("2024-05-10T18:10:00"),
      },
      {
        userId: user._id,
        title: "Discount Redemption",
        type: "redeem",
        points: -150,
        quantity: 1,
        status: "redeemed",
        createdAt: new Date("2024-05-05T13:15:00"),
        updatedAt: new Date("2024-05-05T13:15:00"),
      },
    ]);
  }

  const notificationCount = await Notification.countDocuments({
    userId: user._id,
  });

  if (!notificationCount) {
    await Notification.insertMany([
      {
        userId: user._id,
        title: "You earned 10 points",
        body: "Points have been added for your last 19L refill purchase.",
        read: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        userId: user._id,
        title: "New reward unlocked",
        body: "You are now eligible to redeem a free 19L refill reward.",
        read: true,
        createdAt: new Date(Date.now() - 30 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 30 * 60 * 60 * 1000),
      },
    ]);
  }

  const orderCount = await BottleOrder.countDocuments({ userId: user._id });

  if (!orderCount) {
    await BottleOrder.create({
      userId: user._id,
      productType: "19L Bottle",
      quantity: 1,
      addressSnapshot: user.address,
      status: "delivered",
      etaLabel: "Delivered",
      createdAt: new Date("2024-05-12T10:30:00"),
      updatedAt: new Date("2024-05-12T10:30:00"),
    });
  }

  const referralCount = await Referral.countDocuments({
    referrerUserId: user._id,
  });

  if (!referralCount) {
    await Referral.create({
      referrerUserId: user._id,
      referredPhone: "+91 91234 56789",
      status: "rewarded",
      rewardPoints: 50,
    });
  }

  return user;
}

async function reseedData() {
  await Promise.all([
    BottleOrder.deleteMany({}),
    LoyaltyWallet.deleteMany({}),
    Notification.deleteMany({}),
    Referral.deleteMany({}),
    Reward.deleteMany({}),
    Transaction.deleteMany({}),
    User.deleteMany({}),
  ]);

  return ensureSeedData();
}

module.exports = {
  ensureSeedData,
  reseedData,
};
