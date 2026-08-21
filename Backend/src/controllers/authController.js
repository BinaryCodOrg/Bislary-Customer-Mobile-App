const { body } = require("express-validator");

const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { User } = require("../models/User");
const { requestOtp, verifyOtp } = require("../services/otpService");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../services/tokenService");
const { ensureUser } = require("../services/userProvisionService");
const { asyncHandler } = require("../utils/asyncHandler");
const { formatProfile } = require("../utils/formatters");
const { ApiError } = require("../utils/ApiError");

const requestOtpValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address"),
  body("phone").trim().notEmpty().withMessage("Phone is required"),
];

const verifyOtpValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address"),
  body("phone").trim().notEmpty().withMessage("Phone is required"),
  body("otp").trim().isLength({ min: 4, max: 6 }).withMessage("OTP is invalid"),
];

const refreshValidation = [
  body("refreshToken")
    .trim()
    .notEmpty()
    .withMessage("Refresh token is required"),
];

const logoutValidation = [];

const requestOtpHandler = asyncHandler(async (req, res) => {
  const payload = await requestOtp(req.body.email, req.body.phone);

  res.json(payload);
});

const verifyOtpHandler = asyncHandler(async (req, res) => {
  const { email, phone, otp } = req.body;

  await verifyOtp(email, phone, otp);
  const user = await ensureUser(email, phone);
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshTokens = [...user.refreshTokens, refreshToken].slice(-5);
  await user.save();
  
  console.log(user, "userDetails");
  console.log(formatProfile(user), "Formated user Details");

  res.json({
    success: true,
    token: accessToken,
    refreshToken,
    profile: formatProfile(user),
    phone,
    email,
  });
});

const refreshHandler = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.sub);

  if (!user || !user.refreshTokens.includes(refreshToken)) {
    throw new ApiError(401, "Refresh token is not valid");
  }

  const nextAccessToken = generateAccessToken(user);
  const nextRefreshToken = generateRefreshToken(user);

  user.refreshTokens = user.refreshTokens
    .filter((token) => token !== refreshToken)
    .concat(nextRefreshToken)
    .slice(-5);
  await user.save();

  res.json({
    success: true,
    token: nextAccessToken,
    refreshToken: nextRefreshToken,
  });
});

const logoutHandler = asyncHandler(async (req, res) => {
  if (req.user) {
    req.user.refreshTokens = [];
    await req.user.save();
  }

  res.json({
    success: true,
    message: "Logged out successfully.",
  });
});

module.exports = {
  requestOtpValidation,
  verifyOtpValidation,
  refreshValidation,
  logoutValidation,
  requestOtpHandler,
  verifyOtpHandler,
  refreshHandler,
  logoutHandler,
};
