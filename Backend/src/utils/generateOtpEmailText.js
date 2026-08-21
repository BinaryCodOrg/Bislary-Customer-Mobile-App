const generateOtpEmailText = (otpCode) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login Verification</title>
  <style>
    body, p, a, h1, h2, h3, h4, h5, h6, div {
      font-family: Tahoma, Geneva, sans-serif;
    }
    body { text-align: center; margin: 20px; }
    .container {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
      border: 1px solid #36b446;
      border-radius: 5px;
    }
    h1 { color: #36b446; }
    p { color: #555; text-align: left; }
    .otp-box {
      background-color: #ecf0f1;
      padding: 15px;
      margin: 20px 0;
      border-radius: 5px;
      text-align: center;
      font-size: 24px;
      letter-spacing: 4px;
      font-weight: bold;
      color: #2c3e50;
    }
    .image-container { margin-bottom: 20px; }
    img { display: block; margin: 0 auto; width: 150px; height: auto; }
  </style>
</head>
<body>
  <div class="container">
    <div class="image-container">
      <img src="cid:image001" alt="Adviser Simplicity Logo"/>
    </div>
    <h1>Verify Your Login</h1>
    <p><strong>Dear User,</strong></p>
    <p>Use the following One-Time Password (OTP) to complete your login to Adviser Simplicity:</p>
    <div class="otp-box">${otpCode}</div>
    <p>This OTP is valid for <strong>10 minutes</strong>. After verification you will not need a new OTP for 3 hours.</p>
    <p style="margin-top: 20px;">If you did not attempt to log in, please ignore this email.</p>
    <p>Regards,<br/><strong>The Adviser Simplicity Team</strong><br/>Your Success, Made Simple</p>
  </div>
</body>
</html>
`;

module.exports = { generateOtpEmailText };
