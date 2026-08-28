const nodemailer = require("nodemailer");
const { env } = require("../config/env");
const { ApiError } = require("./ApiError");

// Convert port to a number to ensure type matching
const smtpPort = Number(env.smtp.port) || 587;

// Initialize SMTP transporter
const transporter = nodemailer.createTransport({
  host: env.smtp.brevoHost,
  port: smtpPort,
  // Use true ONLY for port 465 (implicit TLS).
  // Ports 587 and 25 use STARTTLS, so secure MUST be false.
  secure: smtpPort === 465,
  auth: {
    user: env.smtp.brevoUser,
    pass: env.smtp.brevoPass,
  },
});

/**
 * Sends an email using Nodemailer.
 * @param {Object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Subject line
 * @param {string} [options.text] - Plain text body
 * @param {string} [options.html] - HTML formatted body
 */
async function sendEmail({ to, subject, text, html }) {
  try {
    const mailOptions = {
      from: env.smtp.from,
      to,
      subject,
      text,
      html: html || `<p>${text}</p>`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw new ApiError(
      500,
      "Failed to send verification email. Please try again later.",
    );
  }
}

module.exports = {
  sendEmail,
};
