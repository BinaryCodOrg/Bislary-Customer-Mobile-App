const Brevo = require("@getbrevo/brevo");
const { env } = require("../config/env");
const { ApiError } = require("./ApiError");

// Initialize Brevo Transactional Emails API client
const apiInstance = new Brevo.TransactionalEmailsApi();
apiInstance.setApiKey(
  Brevo.TransactionalEmailsApiApiKeys.apiKey,
  env.smtp.brevoPass, // Or env.brevoApiKey depending on your env config
);

/**
 * Sends an email using Brevo's HTTPS API.
 * @param {Object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Subject line
 * @param {string} [options.text] - Plain text body
 * @param {string} [options.html] - HTML formatted body
 */
async function sendEmail({ to, subject, text, html }) {
  try {
    const sendSmtpEmail = new Brevo.SendSmtpEmail();

    sendSmtpEmail.sender = {
      email: env.smtp.from,
      name: env.smtp.fromName || "App",
    };
    sendSmtpEmail.to = [{ email: to }];
    sendSmtpEmail.subject = subject;
    sendSmtpEmail.htmlContent = html || `<p>${text}</p>`;

    if (text) {
      sendSmtpEmail.textContent = text;
    }

    const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log("Email sent successfully. MessageId:", data.messageId);
    return data;
  } catch (error) {
    console.error(
      "Error sending email via Brevo API:",
      error.response?.body || error.message,
    );
    throw new ApiError(
      500,
      "Failed to send verification email. Please try again later.",
    );
  }
}

module.exports = {
  sendEmail,
};
