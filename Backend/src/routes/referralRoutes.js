const express = require("express");

const {
  applyReferralHandler,
  applyReferralValidation,
  getMyReferralHandler,
  shareReferralHandler,
} = require("../controllers/referralController");
const { validateRequest } = require("../middlewares/validateRequest");

const referralRouter = express.Router();

referralRouter.get("/me", getMyReferralHandler);
referralRouter.post("/apply", applyReferralValidation, validateRequest, applyReferralHandler);
referralRouter.post("/share", shareReferralHandler);

module.exports = {
  referralRouter,
};
