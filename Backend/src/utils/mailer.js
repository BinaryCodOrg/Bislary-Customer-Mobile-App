const nodemailer = require("nodemailer");

const { env } = require("../config/env");
const { ApiError } = require("./ApiError");

function isValidBrevoApiKey(key) {
  return typeof key === "string" && key.startsWith("xkeysib-") && key.length > 20;
}

function getFromAddress() {
  if (env.smtp.from) {
    return env.smtp.from;
  }
  if (env.smtp.brevoUser) {
    const name = env.smtp.brevoName || "HydraLink";
    return `"${name}" <${env.smtp.brevoUser}>`;
  }
  if (env.smtp.user) {
    return env.smtp.user;
  }
  return undefined;
}

async function sendViaBrevoApi({ to, subject, text, html }) {
  const senderEmail = env.smtp.brevoUser;
  if (!senderEmail) {
    throw new Error("SMTP_Brevo_User is not set.");
  }
  if (!isValidBrevoApiKey(env.smtp.brevoApi)) {
    throw new Error("SMTP_Brevo_ApiKey is missing or invalid (must start with xkeysib-).");
  }

  const payload = {
    sender: {
      email: senderEmail,
      name: env.smtp.brevoName || "HydraLink",
    },
    to: [{ email: to }],
    subject,
    htmlContent: html || `<p>${text || ""}</p>`,
    ...(text && { textContent: text }),
  };

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": env.smtp.brevoApi,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("Brevo API error:", data);
    throw new Error(data.message || `Brevo API HTTP ${response.status}`);
  }

  console.log("[mail] Brevo API ok, messageId:", data.messageId);
  return data;
}

function createSmtpTransporter() {
  const useBrevoSmtp = env.smtp.brevoUser && env.smtp.brevoPass && env.smtp.brevoHost;
  const useGmail = env.smtp.user && env.smtp.pass;

  if (useBrevoSmtp) {
    const port = Number(env.smtp.port) || 587;
    return nodemailer.createTransport({
      host: env.smtp.brevoHost,
      port,
      secure: port === 465,
      auth: {
        user: env.smtp.brevoUser,
        pass: env.smtp.brevoPass,
      },
    });
  }

  if (useGmail) {
    const port = Number(env.smtp.port) || 587;
    return nodemailer.createTransport({
      host: env.smtp.host || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }

  return null;
}

async function sendViaSmtp({ to, subject, text, html }) {
  const transporter = createSmtpTransporter();
  const from = getFromAddress();
  if (!transporter || !from) {
    throw new Error("No SMTP credentials configured (Brevo SMTP or SMTP_USER/SMTP_PASS).");
  }

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html: html || (text ? `<p>${text}</p>` : undefined),
  });

  console.log("[mail] SMTP ok, messageId:", info.messageId);
  return info;
}

/**
 * Mobile + admin OTP emails. Tries Brevo HTTP API, then SMTP relay / Gmail.
 */
async function sendEmail({ to, subject, text, html }) {
  const errors = [];

  if (isValidBrevoApiKey(env.smtp.brevoApi) && env.smtp.brevoUser) {
    try {
      return await sendViaBrevoApi({ to, subject, text, html });
    } catch (error) {
      errors.push(`Brevo API: ${error.message}`);
      console.warn("[mail] Brevo API failed, trying SMTP…", error.message);
    }
  }

  try {
    return await sendViaSmtp({ to, subject, text, html });
  } catch (error) {
    errors.push(`SMTP: ${error.message}`);
    console.error("[mail] All transports failed:", errors.join(" | "));
    throw new ApiError(
      503,
      "Could not send verification email. Check spam or try again in a few minutes.",
    );
  }
}

module.exports = {
  sendEmail,
  isValidBrevoApiKey,
};