const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  mongodbUri: process.env.MONGODB_URI || "",
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "dev-access-secret",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret",
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "1d",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },
  otp: {
    devCode: process.env.DEV_OTP_CODE || "1234",
  },
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || '"HydraLink" <noreply@yourapp.com>',
    brevoUser: process.env.SMTP_Brevo_User,
    brevoName: process.env.SMTP_Brevo_Name || "HydraLink",
    brevoPass: process.env.SMTP_Brevo_Pass,
    brevoHost: process.env.SMTP_Brevo_HOST || "smtp.gmail.com",
    brevoApi: process.env.SMTP_Brevo_ApiKey || "smtp.gmail.com",
  },
  autoSeed: process.env.AUTO_SEED !== "false",
  autoDeliverOnCreate: process.env.AUTO_DELIVER_ON_CREATE === "true",
  adminApiKey: process.env.ADMIN_API_KEY || "",
  superAdminBootstrapSecret: process.env.SUPER_ADMIN_BOOTSTRAP_SECRET || "",
};

module.exports = {
  env,
};
