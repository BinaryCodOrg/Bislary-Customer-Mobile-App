const { env } = require("../config/env");
const { OtpSession } = require("../models/OtpSession");
const { ApiError } = require("../utils/ApiError");

async function requestOtp(phone) {
  await OtpSession.deleteMany({ phone, purpose: "login" });

  const session = await OtpSession.create({
    phone,
    otp: env.otp.devCode,
    purpose: "login",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
  });

  return {
    session,
    success: true,
    phone,
    message: "OTP sent successfully.",
    devOtp: env.nodeEnv === "production" ? undefined : env.otp.devCode,
  };
}

async function verifyOtp(phone, otp) {
  const session = await OtpSession.findOne({
    phone,
    purpose: "login",
  }).sort({ createdAt: -1 });

  if (!session) {
    throw new ApiError(400, "OTP session not found. Please request a new code.");
  }

  if (session.expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, "OTP has expired. Please request a new code.");
  }

  if (session.otp !== otp) {
    throw new ApiError(400, "Invalid OTP code.");
  }

  session.verified = true;
  await session.save();

  return session;
}

module.exports = {
  requestOtp,
  verifyOtp,
};
