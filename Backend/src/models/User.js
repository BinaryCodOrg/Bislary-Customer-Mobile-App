const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    address: {
      type: String,
      default: "Home, Sector 14",
    },
    avatarInitials: {
      type: String,
      default: "CU",
    },
    referralCode: {
      type: String,
      required: true,
      unique: true,
    },
    tier: {
      type: String,
      default: "Silver",
    },
    nextTier: {
      type: String,
      default: "Gold",
    },
    refreshTokens: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

module.exports = {
  User,
};
