const express = require("express");

const { asyncHandler } = require("../utils/asyncHandler");
const { getShopPricing } = require("../services/pricingService");

const pricingRouter = express.Router();

pricingRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const pricing = await getShopPricing();
    res.json({
      success: true,
      pricing,
    });
  }),
);

module.exports = {
  pricingRouter,
};