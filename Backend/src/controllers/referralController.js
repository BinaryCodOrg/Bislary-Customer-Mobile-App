const { body } = require("express-validator");

const { REFERRER_FIRST_ORDER_POINTS } = require("../constants/referrals");
const { asyncHandler } = require("../utils/asyncHandler");
const {
  buildReferralSummaryForUser,
  linkReferralForUser,
} = require("../services/referralService");

const applyReferralValidation = [
  body("referralCode").trim().notEmpty().withMessage("Referral code is required"),
];

const getMyReferralHandler = asyncHandler(async (req, res) => {
  const summary = await buildReferralSummaryForUser(req.user);
  res.json(summary);
});

const applyReferralHandler = asyncHandler(async (req, res) => {
  const { referral, referrer } = await linkReferralForUser(
    req.user,
    req.body.referralCode,
  );

  res.json({
    success: true,
    message: `Referral linked. ${referrer.name || "Your friend"} will earn ${REFERRER_FIRST_ORDER_POINTS} points when you place your first order.`,
    referral: {
      id: referral._id.toString(),
      referralCode: referral.referralCode,
      referrerName: referrer.name,
      status: referral.status,
    },
    summary: await buildReferralSummaryForUser(req.user),
  });
});

const shareReferralHandler = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    referralCode: req.user.referralCode,
    shareMessage: `Join HydraLink with my referral code ${req.user.referralCode}. Link it in the app before your first order.`,
  });
});

module.exports = {
  applyReferralValidation,
  getMyReferralHandler,
  applyReferralHandler,
  shareReferralHandler,
};