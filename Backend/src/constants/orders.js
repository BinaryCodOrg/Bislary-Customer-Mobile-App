const POINTS_PER_BOTTLE = 10;
const CANCELLABLE_ORDER_STATUSES = ["confirmed"];
const ACTIVE_ORDER_STATUSES = ["confirmed", "in_transit"];

const ADMIN_STATUS_MAP = {
  confirmed: "pending",
  in_transit: "in_transit",
  delivered: "delivered",
  cancelled: "cancelled",
};

const CUSTOMER_STATUS_FROM_ADMIN = {
  pending: "confirmed",
  in_transit: "in_transit",
  delivered: "delivered",
  cancelled: "cancelled",
};

module.exports = {
  POINTS_PER_BOTTLE,
  CANCELLABLE_ORDER_STATUSES,
  ACTIVE_ORDER_STATUSES,
  ADMIN_STATUS_MAP,
  CUSTOMER_STATUS_FROM_ADMIN,
};