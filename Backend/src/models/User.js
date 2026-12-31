const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    address: {
      type: String,
      default: "",
    },
    deliverySociety: {
      type: String,
      enum: ["pak-arab", "shadab", "vital"],
    },
    addressLine: {
      type: String,
      default: "",
    },
    latitude: {
      type: Number,
    },
    longitude: {
      type: Number,
    },
    deliveryPin: {
      latitude: {
        type: Number,
      },
      longitude: {
        type: Number,
      },
      setAt: {
        type: Date,
      },
    },
    isDeliveryProfileComplete: {
      type: Boolean,
      default: false,
    },
    avatarInitials: {
      type: String,
      default: "CU",
    },
    referralCode: {
      type: String,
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
    expoPushTokens: {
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
