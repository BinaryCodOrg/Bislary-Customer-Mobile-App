const { ADMIN_STATUS_MAP } = require("../constants/orders");
const {
  NEW_BOTTLE_PRICE_RS,
  REFILL_PRICE_RS,
} = require("../constants/pricing");
const { formatRelativeTime } = require("./formatters");

function orderRevenueRs(order) {
  const unit =
    order.orderType === "new" ? NEW_BOTTLE_PRICE_RS : REFILL_PRICE_RS;
  return unit * order.quantity;
}

function formatAdminOrder(order, user) {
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
    revenueRs: orderRevenueRs(order),
    ageLabel: formatRelativeTime(createdAt),
    createdAt,
    pointsAwarded: Boolean(order.pointsAwarded),
  };
}

module.exports = {
  formatAdminOrder,
  orderRevenueRs,
};