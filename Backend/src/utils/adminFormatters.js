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

function formatAdminOrder(order, user, pricing) {
  const createdAt = order.createdAt || new Date();
  return {
    id: order._id.toString(),
    customerName: user?.name || "Customer",
    customerPhone: user?.phone || "",
    customerEmail: user?.email || "",
    quantity: order.quantity,
    productType: order.productType,
    orderType: order.orderType || "refill",
    address: order.addressSnapshot,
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