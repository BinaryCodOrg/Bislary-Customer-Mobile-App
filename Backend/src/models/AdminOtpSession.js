const mongoose = require("mongoose");

/** Short-lived email OTP for Web Admin Portal login (not mobile OtpSession). */
const adminOtpSessionSchema = new mongoose.Schema(
  {
    challengeId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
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
  { timestamps: true, collection: "AdminOtpSessions" },
);

const AdminOtpSession = mongoose.model("AdminOtpSession", adminOtpSessionSchema);

module.exports = {
  AdminOtpSession,
};