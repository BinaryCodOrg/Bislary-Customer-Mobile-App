const mongoose = require("mongoose");

const bottleOrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    productType: {
      type: String,
      default: "19L Bottle",
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    addressSnapshot: {
      type: String,
      required: true,
    },
    customerNameSnapshot: {
      type: String,
      default: "",
    },
    orderType: {
      type: String,
      enum: ["refill", "new"],
      default: "refill",
    },
    status: {
      type: String,
      enum: ["confirmed", "in_transit", "delivered", "cancelled"],
      default: "confirmed",
    },
    pointsAwarded: {
      type: Boolean,
      default: false,
    },
    etaLabel: {
      type: String,
      default: "Today",
    },
  },
  {
    timestamps: true,
  },
);

const BottleOrder = mongoose.model("BottleOrder", bottleOrderSchema);

module.exports = {
  BottleOrder,
};
