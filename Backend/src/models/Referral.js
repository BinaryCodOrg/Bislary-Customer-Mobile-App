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
      default: null,
    },
    referredPhone: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "applied", "rewarded"],
      default: "pending",
    },
    rewardPoints: {
      type: Number,
      default: 50,
    },
  },
  {
    timestamps: true,
  },
);

const Referral = mongoose.model("Referral", referralSchema);

module.exports = {
  Referral,
};
