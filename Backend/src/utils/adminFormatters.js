const { ADMIN_STATUS_MAP } = require("../constants/orders");
const {
  NEW_BOTTLE_PRICE_RS,
  REFILL_PRICE_RS,
} = require("../constants/pricing");
const { formatRelativeTime } = require("./formatters");

function orderRevenueRs(order, pricing) {
  const refillRs = pricing?.refillRs ?? REFILL_PRICE_RS;
  const newBottleRs = pricing?.newBottleRs ?? NEW_BOTTLE_PRICE_RS;
  const unit = order.orderType === "new" ? newBottleRs : refillRs;
  return unit * order.quantity;
}

const SOCIETY_LABELS = {
  "pak-arab": "Pak Arab",
  shadab: "Shadab",
  vital: "Vital",
};

function customerNameForAdmin(user, order) {
  const snapshot = String(order?.customerNameSnapshot || "").trim();
  if (snapshot) {
    return snapshot;
  }
  if (!user) {
    return "Customer";
  }
  const name = String(user.name || "").trim();
  if (name) {
    return name;
  }
  const emailLocal = String(user.email || "").split("@")[0]?.trim();
  if (emailLocal) {
    return emailLocal;
  }
  return "Customer";
}

function resolveOrderAddress(order, user) {
  const snapshot = String(order?.addressSnapshot || "").trim();
  if (snapshot) {
    return snapshot;
  }
  if (!user) {
    return "";
  }
  const line = String(user.addressLine || "").trim();
  const societyKey = user.deliverySociety;
  const societyLabel = societyKey ? SOCIETY_LABELS[societyKey] || societyKey : "";
  if (line && societyLabel) {
    return `${line}, ${societyLabel}`;
  }
  if (line) {
    return line;
  }
  return String(user.address || "").trim();
}

function formatAdminOrder(order, user, pricing) {
  const createdAt = order.createdAt || new Date();
  return {
    id: order._id.toString(),
    customerName: customerNameForAdmin(user, order),
    customerPhone: user?.phone || "",
    customerEmail: user?.email || "",
    quantity: order.quantity,
    productType: order.productType,
    orderType: order.orderType || "refill",
    address: resolveOrderAddress(order, user),
    status: ADMIN_STATUS_MAP[order.status] || order.status,
    rawStatus: order.status,
    eta: order.etaLabel,
    revenueRs: orderRevenueRs(order, pricing),
    ageLabel: formatRelativeTime(createdAt),
    createdAt,
    pointsAwarded: Boolean(order.pointsAwarded),
  };
}

module.exports = {
  formatAdminOrder,
  orderRevenueRs,
};