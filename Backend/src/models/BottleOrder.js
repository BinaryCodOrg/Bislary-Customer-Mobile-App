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
    status: {
      type: String,
      enum: ["confirmed", "delivered", "cancelled"],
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
