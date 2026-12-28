const mongoose = require("mongoose");

const referralSchema = new mongoose.Schema(
  {
    referrerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    referredUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    referredPhone: {
      type: String,
      required: true,
    },
    referralCode: {
      type: String,
      required: true,
      trim: true,
    },
    /** pending = linked, waiting for referred user's first order; rewarded = referrer paid out */
    status: {
      type: String,
      enum: ["pending", "rewarded"],
      default: "pending",
    },
    referrerRewardPoints: {
      type: Number,
      default: 50,
    },
    referredRewardPoints: {
      type: Number,
      default: 50,
    },
    firstOrderAt: {
      type: Date,
      default: null,
    },
    rewardedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

referralSchema.index({ referredUserId: 1 }, { unique: true });
referralSchema.index({ referrerUserId: 1, referredUserId: 1 }, { unique: true });

const Referral = mongoose.model("Referral", referralSchema);

module.exports = {
  Referral,
};