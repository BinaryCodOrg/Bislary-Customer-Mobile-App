const { BottleOrder } = require("../models/BottleOrder");
const { ShopExpense } = require("../models/ShopExpense");
const { ApiError } = require("../utils/ApiError");
const { formatAdminOrder } = require("../utils/adminFormatters");
const { publishAdminEvent } = require("./adminEventBus");
const { ensureUser } = require("./userProvisionService");
const { getShopPricing } = require("./pricingService");

const WALK_IN_PHONE = "+920000000001";
const WALK_IN_EMAIL = "walk-in-shop@hydralink.local";
const WALK_IN_ADDRESS = "Walk-in · Shop counter";

async function ensureWalkInUser() {
  return ensureUser(WALK_IN_EMAIL, WALK_IN_PHONE, {
    name: "Walk-in Customer",
    email: WALK_IN_EMAIL,
    address: WALK_IN_ADDRESS,
    avatarInitials: "WI",
  });
}

async function createWalkInShopSale({ kind, quantity = 1 }) {
  const orderType = kind === "new" ? "new" : "refill";
  const qty = Math.max(1, Number(quantity) || 1);
  const user = await ensureWalkInUser();

  const order = await BottleOrder.create({
    userId: user._id,
    quantity: qty,
    orderType,
    productType: "19L Bottle",
    addressSnapshot: WALK_IN_ADDRESS,
    status: "delivered",
    etaLabel: "Delivered",
    pointsAwarded: true,
  });

  const pricing = await getShopPricing();
  const formatted = formatAdminOrder(order, user, pricing);
  publishAdminEvent("order.created", formatted);
  return formatted;
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function listShopExpenses({ day } = {}) {
  const query = {};
  if (day) {
    const start = startOfDay(day);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    query.createdAt = { $gte: start, $lt: end };
  }

  const rows = await ShopExpense.find(query).sort({ createdAt: -1 }).limit(day ? 100 : 500);
  return rows.map((row) => ({
    id: row._id.toString(),
    name: row.name,
    amount: row.amount,
    createdAt: row.createdAt,
  }));
}

async function addShopExpense({ name, amount, adminId }) {
  const trimmed = String(name || "").trim();
  const value = Number(amount);
  if (!trimmed || !Number.isFinite(value) || value <= 0) {
    throw new ApiError(400, "Expense name and a positive amount are required.");
  }

  const doc = await ShopExpense.create({
    name: trimmed,
    amount: value,
    recordedBy: adminId,
  });

  return {
    id: doc._id.toString(),
    name: doc.name,
    amount: doc.amount,
    createdAt: doc.createdAt,
  };
}

async function sumTodayExpenses() {
  const start = startOfDay(new Date());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const rows = await ShopExpense.find({ createdAt: { $gte: start, $lt: end } });
  return rows.reduce((sum, row) => sum + row.amount, 0);
}

async function createCounterOrder({ address, quantity = 1, orderType = "refill" }) {
  const line = String(address || "").trim();
  if (!line) {
    throw new ApiError(400, "House no. or address is required.");
  }
  const user = await ensureWalkInUser();
  const qty = Math.max(1, Number(quantity) || 1);
  const type = orderType === "new" ? "new" : "refill";

  const order = await BottleOrder.create({
    userId: user._id,
    quantity: qty,
    orderType: type,
    productType: "19L Bottle",
    addressSnapshot: line,
    status: "confirmed",
    etaLabel: "Pending",
  });

  const pricing = await getShopPricing();
  const formatted = formatAdminOrder(order, user, pricing);
  publishAdminEvent("order.created", formatted);
  return formatted;
}

module.exports = {
  createWalkInShopSale,
  createCounterOrder,
  listShopExpenses,
  addShopExpense,
  sumTodayExpenses,
};