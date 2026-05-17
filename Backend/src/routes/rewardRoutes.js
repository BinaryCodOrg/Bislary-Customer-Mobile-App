const express = require("express");

const {
  getRewardsHandler,
  redeemRewardHandler,
  redeemValidation,
} = require("../controllers/rewardController");
const { validateRequest } = require("../middlewares/validateRequest");

const rewardRouter = express.Router();

rewardRouter.get("/", getRewardsHandler);
rewardRouter.post("/:rewardId/redeem", redeemValidation, validateRequest, redeemRewardHandler);

module.exports = {
  rewardRouter,
};
