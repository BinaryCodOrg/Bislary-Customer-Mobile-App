const mongoose = require("mongoose");

const loyaltyWalletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    pointsBalance: {
      type: Number,
      default: 0,
    },
    nextTierPoints: {
      type: Number,
      default: 500,
    },
    monthlyEarned: {
      type: Number,
      default: 0,
    },
    scanBonus: {
      type: Number,
      default: 15,
    },
  },
  {
    timestamps: true,
  },
);

const LoyaltyWallet = mongoose.model("LoyaltyWallet", loyaltyWalletSchema);

module.exports = {
  LoyaltyWallet,
};
