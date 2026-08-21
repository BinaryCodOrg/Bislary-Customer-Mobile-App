const mongoose = require("mongoose");

const otpSessionSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    otp: {
      type: String,
      required: true,
    },
    purpose: {
      type: String,
      default: "login",
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const OtpSession = mongoose.model("OtpSession", otpSessionSchema);

module.exports = {
  OtpSession,
};
