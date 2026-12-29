const mongoose = require("mongoose");

const shopPricingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
      immutable: true,
    },
    refillRs: {
      type: Number,
      required: true,
      min: 1,
    },
    newBottleRs: {
      type: Number,
      required: true,
      min: 1,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  { timestamps: true, collection: "ShopPricing" },
);

const ShopPricing = mongoose.model("ShopPricing", shopPricingSchema);

module.exports = {
  ShopPricing,
};