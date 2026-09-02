const { env } = require("../config/env");
const { ApiError } = require("./ApiError");

/**
 * Sends an email using Brevo's direct HTTP REST API via fetch.
 * @param {Object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Subject line
 * @param {string} [options.text] - Plain text body
 * @param {string} [options.html] - HTML formatted body
 */

async function sendEmail({ to, subject, text, html }) {
  try {
    const senderEmail = env.smtp.brevoUser;

    if (!senderEmail) {
      throw new Error(
        "Sender email (env.smtp.brevoUser) is undefined or missing in environment variables.",
      );
    }

    const payload = {
      sender: {
        email: senderEmail,
        name: env.smtp.brevoName || "App",
      },
      to: [{ email: to }],
      subject: subject,
      htmlContent: html || `<p>${text}</p>`,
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

    const data = await response.json();

    if (!response.ok) {
      console.error("Brevo API Response Error:", data);
      throw new Error(data.message || "Failed to send email via Brevo API");
    }

    console.log("Email sent successfully. MessageId:", data.messageId);
    return data;
  } catch (error) {
    console.error("Error sending email via Brevo HTTP API:", error.message);
    throw new ApiError(
      500,
      "Failed to send verification email. Please try again later.",
    );
  }
}

module.exports = {
  sendEmail,
};
