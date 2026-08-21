const express = require("express");

const { authMiddleware } = require("../middlewares/auth");
const { validateRequest } = require("../middlewares/validateRequest");
const {
  logoutHandler,
  logoutValidation,
  refreshHandler,
  refreshValidation,
  requestOtpHandler,
  requestOtpValidation,
  verifyOtpHandler,
  verifyOtpValidation,
} = require("../controllers/authController");

const authRouter = express.Router();

authRouter.post(
  "/otp/request",
  requestOtpValidation,
  validateRequest,
  requestOtpHandler,
);
authRouter.post(
  "/otp/verify",
  verifyOtpValidation,
  validateRequest,
  verifyOtpHandler,
);
authRouter.post("/refresh", refreshValidation, validateRequest, refreshHandler);
authRouter.post(
  "/logout",
  authMiddleware,
  logoutValidation,
  validateRequest,
  logoutHandler,
);

module.exports = {
  authRouter,
};
