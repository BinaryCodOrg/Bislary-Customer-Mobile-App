const { CUSTOMER_STATUS_FROM_ADMIN } = require("../constants/orders");
const { BottleOrder } = require("../models/BottleOrder");
const { User } = require("../models/User");
const { ApiError } = require("../utils/ApiError");
const { formatAdminOrder } = require("../utils/adminFormatters");
const { createNotification } = require("./activityService");
const { publishAdminEvent } = require("./adminEventBus");
const { listShopExpenses, sumTodayExpenses } = require("./adminShopService");
const { markOrderDelivered } = require("./orderFulfillmentService");
const { getShopPricing } = require("./pricingService");

const ETA_BY_STATUS = {
  confirmed: "Pending",
  in_transit: "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

async function loadOrderWithUser(orderId) {
  const order = await BottleOrder.findById(orderId);
  if (!order) {
    return null;
  }
  const user = await User.findById(order.userId);
  return { order, user };
}

async function updateOrderStatusByAdmin(orderId, adminStatus) {
  const mapped = CUSTOMER_STATUS_FROM_ADMIN[adminStatus];
  if (!mapped) {
    throw new ApiError(400, "Invalid order status.");
  }

  const { order, user } = await loadOrderWithUser(orderId);
  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (order.status === "cancelled") {
    throw new ApiError(400, "Cancelled orders cannot be updated.");
  }

  const pricing = await getShopPricing();

  if (mapped === "delivered") {
    if (order.status === "delivered") {
      return formatAdminOrder(order, user, pricing);
    }

    const delivery = await markOrderDelivered(order._id);
    const refreshed = await BottleOrder.findById(order._id);
    const formatted = formatAdminOrder(refreshed, user, pricing);

    publishAdminEvent("order.updated", formatted);
    return formatted;
  }

  if (mapped === "in_transit" && order.status === "delivered") {
    throw new ApiError(400, "Delivered orders cannot move back to in transit.");
  }

  order.status = mapped;
  order.etaLabel = ETA_BY_STATUS[mapped] || order.etaLabel;
  await order.save();

  if (mapped === "in_transit") {
    await createNotification({
      userId: order.userId,
      title: "Order in transit",
      body: "Your bottle order is on the way. Track status in the app.",
      orderId: order._id,
      type: "order_status",
    });
  }

  if (mapped === "cancelled") {
    await createNotification({
      userId: order.userId,
      title: "Order cancelled",
      body: "Your order was cancelled by the shop.",
      orderId: order._id,
      type: "order_status",
    });
  }

  const formatted = formatAdminOrder(order, user, pricing);
  publishAdminEvent("order.updated", formatted);
  return formatted;
}

async function listAdminOrders({ status, limit = 50 } = {}) {
  const pricing = await getShopPricing();
  const query = {};
  if (status && status !== "all") {
    if (status === "pending") {
      query.status = "confirmed";
    } else {
      query.status = CUSTOMER_STATUS_FROM_ADMIN[status] || status;
    }
  }

  const orders = await BottleOrder.find(query)
    .sort({ createdAt: -1 })
    .limit(limit);

  const userIds = [...new Set(orders.map((o) => o.userId.toString()))];
  const users = await User.find({ _id: { $in: userIds } });
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));

  return orders.map((order) =>
    formatAdminOrder(order, userMap.get(order.userId.toString()), pricing),
  );
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getDashboardSummary() {
  const pricing = await getShopPricing();
  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  const recentOrders = await BottleOrder.find({
    createdAt: { $gte: yesterdayStart },
  });

  let todayRevenue = 0;
  let yesterdayRevenue = 0;
  let todayBottles = 0;
  let todaySaleCount = 0;

  for (const order of recentOrders) {
    if (order.status === "cancelled") {
      continue;
    }
    const unit =
      order.orderType === "new" ? pricing.newBottleRs : pricing.refillRs;
    const revenue = unit * order.quantity;
    const createdAt = order.createdAt;

    if (createdAt >= todayStart) {
      todayRevenue += revenue;
      todayBottles += order.quantity;
      todaySaleCount += 1;
    } else if (createdAt >= yesterdayStart && createdAt < todayStart) {
      yesterdayRevenue += revenue;
    }
  }

  const revenueDeltaPct =
    yesterdayRevenue > 0
      ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100
      : todayRevenue > 0
        ? 100
        : 0;

  const pendingDeliveries = await BottleOrder.countDocuments({
    status: { $in: ["confirmed", "in_transit"] },
  });

  const deliveredToday = await BottleOrder.countDocuments({
    status: "delivered",
    updatedAt: { $gte: todayStart },
  });

  const deliveryTarget = Math.max(pendingDeliveries + deliveredToday, 6);

  const chartStart = new Date(todayStart);
  chartStart.setDate(chartStart.getDate() - 6);

  const weekOrders = await BottleOrder.find({
    createdAt: { $gte: chartStart },
    status: { $ne: "cancelled" },
  });

  const bottlesByDay = {};
  for (let i = 0; i < 7; i += 1) {
    const day = new Date(chartStart);
    day.setDate(chartStart.getDate() + i);
    const key = day.toISOString().slice(0, 10);
    bottlesByDay[key] = 0;
  }

  let refillBottles = 0;
  let newBottles = 0;
  for (const order of weekOrders) {
    const key = startOfDay(order.createdAt).toISOString().slice(0, 10);
    if (bottlesByDay[key] != null) {
      bottlesByDay[key] += order.quantity;
    }
    if (order.orderType === "new") {
      newBottles += order.quantity;
    } else {
      refillBottles += order.quantity;
    }
  }

  const mixTotal = refillBottles + newBottles;
  const refillPct = mixTotal ? Math.round((refillBottles / mixTotal) * 100) : 0;
  const todayExpensesRs = await sumTodayExpenses();
  const todayExpenses = await listShopExpenses({ day: new Date() });

  return {
    todayRevenueRs: todayRevenue,
    revenueDeltaPct: Number(revenueDeltaPct.toFixed(1)),
    todayBottles,
    todaySalesCount: todaySaleCount,
    todayExpensesRs,
    todayExpenses,
    pendingDeliveries,
    deliveredToday,
    deliveryTarget,
    bottlesSoldSeries: Object.entries(bottlesByDay).map(([date, bottles]) => ({
      date,
      bottles,
    })),
    salesMix: {
      refillPct,
      newBottlePct: mixTotal ? 100 - refillPct : 0,
      refillBottles,
      newBottles,
    },
    pricing: {
      refillRs: pricing.refillRs,
      newBottleRs: pricing.newBottleRs,
      updatedAt: pricing.updatedAt,
    },
  };
}

async function notifyOrderCreated(order, user) {
  const pricing = await getShopPricing();
  const formatted = formatAdminOrder(order, user, pricing);
  publishAdminEvent("order.created", formatted);
  return formatted;
}

module.exports = {
  updateOrderStatusByAdmin,
  listAdminOrders,
  getDashboardSummary,
  notifyOrderCreated,
};