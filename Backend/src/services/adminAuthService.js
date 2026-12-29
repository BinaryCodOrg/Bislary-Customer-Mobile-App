const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { env } = require("../config/env");
const { Admin } = require("../models/Admin");
const { AdminOtpSession } = require("../models/AdminOtpSession");
const { ApiError } = require("../utils/ApiError");
const { generateOtpEmailText } = require("../utils/generateOtpEmailText");
const { sendEmail } = require("../utils/mailer");

const PORTAL_ADMIN_ROLES = ["Admin", "SuperAdmin"];

function isPortalAdminRole(role) {
  return PORTAL_ADMIN_ROLES.includes(role);
}
const ADMIN_OTP_MINUTES = 10;

function getPasswordHash(admin) {
  return admin.Password || admin.password || "";
}

function formatAdminSafe(admin) {
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role || "Admin",
  };
}

function generate4DigitOtp() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function generateAdminAccessToken(admin) {
  const role = isPortalAdminRole(admin.role) ? admin.role : "Admin";
  return jwt.sign(
    {
      sub: admin._id.toString(),
      role,
      email: admin.email,
      audience: "hydralink-admin-portal",
    },
    env.jwt.accessSecret,
    { expiresIn: env.jwt.accessExpiresIn },
  );
}

function verifyAdminAccessToken(token) {
  const payload = jwt.verify(token, env.jwt.accessSecret);
  if (!isPortalAdminRole(payload.role)) {
    const error = new Error("Not a web admin token");
    error.statusCode = 403;
    throw error;
  }
  if (payload.audience && payload.audience !== "hydralink-admin-portal") {
    const error = new Error("Invalid admin token audience");
    error.statusCode = 403;
    throw error;
  }
  return payload;
}

async function verifyAdminPassword(email, password) {
  const admin = await Admin.findOne({
    email: email.toLowerCase(),
    active: true,
    role: { $in: PORTAL_ADMIN_ROLES },
  }).setOptions({ strict: false });

  if (!admin) {
    return null;
  }

  const passwordHash = getPasswordHash(admin);
  if (!passwordHash) {
    return null;
  }

  const passwordOk = await bcrypt.compare(password, passwordHash);
  return passwordOk ? admin : null;
}

async function startAdminEmailOtpLogin(admin) {
  await AdminOtpSession.deleteMany({ adminId: admin._id, verified: false });

  const otpCode = generate4DigitOtp();
  const challengeId = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + ADMIN_OTP_MINUTES * 60 * 1000);

  await AdminOtpSession.create({
    challengeId,
    adminId: admin._id,
    email: admin.email,
    otp: otpCode,
    expiresAt,
  });

  try {
    await sendEmail({
      to: admin.email,
      subject: "HydroLink Admin — verification code",
      text: `Your admin sign-in code is: ${otpCode}. It expires in ${ADMIN_OTP_MINUTES} minutes.`,
      html: generateOtpEmailText(otpCode),
    });
  } catch (error) {
    if (env.nodeEnv !== "production") {
      console.warn(
        `[admin-otp] Email failed; dev OTP for ${admin.email}: ${otpCode}`,
        error?.message,
      );
    } else {
      throw new ApiError(503, "Could not send OTP email. Try again later.");
    }
  }

  return {
    challengeId,
    message: `Verification code sent to ${admin.email}.`,
    expiresInMinutes: ADMIN_OTP_MINUTES,
  };
}

async function completeAdminEmailOtpLogin(challengeId, otp) {
  const session = await AdminOtpSession.findOne({ challengeId, verified: false });

  if (!session) {
    throw new ApiError(400, "Login session expired. Sign in with email and password again.");
  }

  if (session.expiresAt.getTime() < Date.now()) {
    await AdminOtpSession.deleteOne({ _id: session._id });
    throw new ApiError(400, "OTP has expired. Sign in with email and password again.");
  }

  if (String(session.otp) !== String(otp).trim()) {
    throw new ApiError(400, "Invalid verification code.");
  }

  const admin = await Admin.findById(session.adminId);
  if (!admin || !admin.active || !isPortalAdminRole(admin.role)) {
    throw new ApiError(401, "Admin account is not available.");
  }

  session.verified = true;
  await session.save();
  await AdminOtpSession.deleteMany({ adminId: admin._id, verified: false });

  return {
    admin,
    token: generateAdminAccessToken(admin),
  };
}

function assertNotMobileUserToken(payload) {
  if (payload.phone && !isPortalAdminRole(payload.role)) {
    throw new ApiError(403, "Mobile app login cannot access the admin portal.");
  }
}

module.exports = {
  PORTAL_ADMIN_ROLES,
  isPortalAdminRole,
  formatAdminSafe,
  generateAdminAccessToken,
  verifyAdminAccessToken,
  verifyAdminPassword,
  startAdminEmailOtpLogin,
  completeAdminEmailOtpLogin,
  assertNotMobileUserToken,
};