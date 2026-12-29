const {
  NEW_BOTTLE_PRICE_RS,
  REFILL_PRICE_RS,
} = require("../constants/pricing");
const { ShopPricing } = require("../models/ShopPricing");
const { ApiError } = require("../utils/ApiError");

const PRICING_KEY = "default";

async function getShopPricing() {
  let doc = await ShopPricing.findOne({ key: PRICING_KEY });
  if (!doc) {
    doc = await ShopPricing.create({
      key: PRICING_KEY,
      refillRs: REFILL_PRICE_RS,
      newBottleRs: NEW_BOTTLE_PRICE_RS,
    });
  }
  return {
    refillRs: doc.refillRs,
    newBottleRs: doc.newBottleRs,
    updatedAt: doc.updatedAt,
  };
}

async function updateShopPricing({ refillRs, newBottleRs, adminId }) {
  const refill = Number(refillRs);
  const bottle = Number(newBottleRs);
  if (!Number.isFinite(refill) || refill < 1 || refill > 1_000_000) {
    throw new ApiError(400, "Refill price must be a positive number.");
  }
  if (!Number.isFinite(bottle) || bottle < 1 || bottle > 1_000_000) {
    throw new ApiError(400, "New bottle price must be a positive number.");
  }

  const doc = await ShopPricing.findOneAndUpdate(
    { key: PRICING_KEY },
    {
      $set: {
        refillRs: Math.round(refill),
        newBottleRs: Math.round(bottle),
        updatedBy: adminId,
      },
      $setOnInsert: { key: PRICING_KEY },
    },
    { upsert: true, new: true },
  );

  return {
    refillRs: doc.refillRs,
    newBottleRs: doc.newBottleRs,
    updatedAt: doc.updatedAt,
  };
}

module.exports = {
  getShopPricing,
  updateShopPricing,
};