const { User } = require("../models/User");

async function sendExpoPush(messages) {
  if (!messages.length) {
    return;
  }

  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    const text = await response.text();
    console.warn("[push] Expo push failed:", response.status, text);
  }
}

async function sendPushToUser(userId, { title, body, data = {} }) {
  const user = await User.findById(userId).select("expoPushTokens");
  const tokens = (user?.expoPushTokens || []).filter(Boolean);
  if (!tokens.length) {
    return;
  }

  const messages = tokens.map((token) => ({
    to: token,
    sound: "default",
    title,
    body,
    priority: "high",
    channelId: "orders",
    data,
  }));

  await sendExpoPush(messages);
}

async function registerExpoPushToken(userId, token) {
  const normalized = String(token || "").trim();
  if (!normalized.startsWith("ExponentPushToken") && !normalized.startsWith("ExpoPushToken")) {
    return { ok: false, reason: "invalid_token" };
  }

  await User.findByIdAndUpdate(userId, {
    $addToSet: { expoPushTokens: normalized },
  });

  return { ok: true };
}

module.exports = {
  sendPushToUser,
  registerExpoPushToken,
};