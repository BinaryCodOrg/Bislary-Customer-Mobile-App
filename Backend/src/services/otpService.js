const { env } = require("../config/env");
const { OtpSession } = require("../models/OtpSession");
const { User } = require("../models/User"); // Reference your User model
const { ApiError } = require("../utils/ApiError");
const { generateOtpEmailText } = require("../utils/generateOtpEmailText");
const { sendEmail } = require("../utils/mailer"); // Transport helper (e.g., Nodemailer / Resend)

// Helper to generate a 4-digit OTP
const generate4DigitOtp = () =>
  Math.floor(1000 + Math.random() * 9000).toString();

async function requestOtp(email, phone) {
  if (!email && !phone) {
    throw new ApiError(400, "Email or phone number is required.");
  }

  // 2. Ensure User exists or handle dynamic user creation/check
  let user = await User.findOne({
    $or: [{ email }, { phone }],
  });
  if (!user) {
    // Function to get clean 2-letter initials from name or email
    const getInitials = (str) => {
      if (!str) return "US"; // Fallback
      const cleanStr = str.split("@")[0]; // Remove domain if email
      const parts = cleanStr.split(/[\s._-]+/).filter(Boolean); // Split by space, dot, dash, or underscore

      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase(); // E.g., "John Doe" or "john.doe" -> "JD"
      }
      return cleanStr.slice(0, 2).toUpperCase(); // E.g., "john" -> "JO"
    };

    // Usage
    const avatarInitials = getInitials(email); // "john.doe@gmail.com" -> "JD"
    const referralCode = `REF${Math.random().toString(36).slice(2, 5).toUpperCase()}${avatarInitials}`;

    // Optional: Auto-register user or throw an error if registration is separate
    user = await User.create({
      email,
      phone,
      isVerified: false,
      referralCode,
      avatarInitials,
    });
  }
  // 3. Clear existing sessions for this specific purpose & user contact
  await OtpSession.deleteMany({
    $or: [{ email }, { phone }],
  });

  // 4. Generate dynamic OTP (or use dev code only in explicit local dev mode)
  const otpCode = generate4DigitOtp();

  // 5. Create OTP Session in database
  const session = await OtpSession.create({
    email,
    phone,
    otp: otpCode,
    purpose: "login",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes validity
  });

  // 6. Send OTP via Email service
  if (email) {
    try {
      await sendEmail({
        to: email,
        subject: "Your Login Verification Code",
        text: `Your login code is: ${otpCode}`,
        html: generateOtpEmailText(otpCode),
      });
    } catch (error) {
      if (env.nodeEnv !== "production") {
        console.warn(
          `[mobile-otp] Email failed for ${email}; dev code: ${otpCode}`,
          error?.message,
        );
      } else {
        await OtpSession.deleteOne({ _id: session._id });
        throw error;
      }
    }
  }

  const response = {
    success: true,
    message: "OTP sent successfully to your email.",
  };

  if (env.nodeEnv !== "production" && email) {
    response.devOtpHint =
      "If email did not arrive, check server logs for [mobile-otp] or use DEV_OTP only in local dev.";
  }

  return response;
}

async function verifyOtp(email, phone, otp) {
  const filter = { purpose: "login" };
  if (email) filter.email = email;
  if (phone) filter.phone = phone;

  // 1. Fetch latest active session
  const session = await OtpSession.findOne({
    $or: [{ email }, { phone }],
  });

  if (!session) {
    throw new ApiError(
      400,
      "OTP session not found. Please request a new code.",
    );
  }

  // 2. Validate expiration
  if (session.expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, "OTP has expired. Please request a new code.");
  }

  // 3. Validate OTP matching
  if (session.otp !== otp) {
    throw new ApiError(400, "Invalid OTP code.");
  }

  // 4. Update session status
  session.verified = true;
  await session.save();

  // 5. Update user status or return user data
  const user = await User.findOneAndUpdate(
    filter,
    { isVerified: true },
    { new: true },
  );

  return { session, user };
}

module.exports = {
  requestOtp,
  verifyOtp,
};
