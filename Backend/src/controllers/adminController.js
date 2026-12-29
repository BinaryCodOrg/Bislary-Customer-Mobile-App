const { body, param } = require("express-validator");

const { asyncHandler } = require("../utils/asyncHandler");
const {
  completeAdminEmailOtpLogin,
  formatAdminSafe,
  startAdminEmailOtpLogin,
  verifyAdminPassword,
} = require("../services/adminAuthService");
const { adminEventBus } = require("../services/adminEventBus");
const {
  getDashboardSummary,
  listAdminOrders,
  updateOrderStatusByAdmin,
} = require("../services/adminOrderService");
const { registerSuperAdmin } = require("../services/adminRegistrationService");
const {
  addShopExpense,
  createCounterOrder,
  createWalkInShopSale,
  listShopExpenses,
} = require("../services/adminShopService");
const {
  getShopPricing,
  updateShopPricing,
} = require("../services/pricingService");
const { ApiError } = require("../utils/ApiError");

const superAdminRegisterValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
];

const adminLoginValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

const adminVerifyOtpValidation = [
  body("challengeId").trim().notEmpty().withMessage("Login session is required"),
  body("otp")
    .trim()
    .isLength({ min: 4, max: 6 })
    .withMessage("Enter the verification code from your email"),
];

const updateStatusValidation = [
  param("orderId").trim().notEmpty(),
  body("status")
    .isIn(["pending", "in_transit", "delivered", "cancelled"])
    .withMessage("Invalid status"),
];

const shopSaleValidation = [
  body("kind")
    .isIn(["refill", "new"])
    .withMessage("kind must be refill or new"),
  body("quantity").optional().isInt({ min: 1, max: 50 }),
];

const expenseValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("amount").isFloat({ min: 0.01 }).withMessage("Valid amount is required"),
];

const counterOrderValidation = [
  body("address").trim().notEmpty().withMessage("House no. or address is required"),
  body("quantity").optional().isInt({ min: 1, max: 50 }),
  body("orderType").optional().isIn(["refill", "new"]),
];

const updatePricingValidation = [
  body("refillRs")
    .isFloat({ min: 1, max: 1000000 })
    .withMessage("Invalid refill price"),
  body("newBottleRs")
    .isFloat({ min: 1, max: 1000000 })
    .withMessage("Invalid new bottle price"),
];

/** Backend-only: create SuperAdmin in AdminTable (not used by WebAdminPortal UI). */
const registerSuperAdminHandler = asyncHandler(async (req, res) => {
  const admin = await registerSuperAdmin({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
  });

  res.status(201).json({
    success: true,
    message:
      "Super admin registered. Sign in via the Web Admin login (email, password, email OTP).",
    admin,
  });
});

/** Step 1: email + password → send OTP to admin email */
const loginHandler = asyncHandler(async (req, res) => {
  const admin = await verifyAdminPassword(req.body.email, req.body.password);

  if (!admin) {
    throw new ApiError(401, "Invalid admin email or password.");
  }

  const challenge = await startAdminEmailOtpLogin(admin);

  res.json({
    success: true,
    step: "otp_required",
    challengeId: challenge.challengeId,
    message: challenge.message,
    expiresInMinutes: challenge.expiresInMinutes,
    admin: {
      email: admin.email,
      name: admin.name,
    },
  });
});

/** Step 2: OTP from email → dashboard JWT */
const verifyOtpHandler = asyncHandler(async (req, res) => {
  const { admin, token } = await completeAdminEmailOtpLogin(
    req.body.challengeId,
    req.body.otp,
  );

  res.json({
    success: true,
    token,
    admin: formatAdminSafe(admin),
  });
});

const dashboardHandler = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary();
  res.json(summary);
});

const listOrdersHandler = asyncHandler(async (req, res) => {
  const orders = await listAdminOrders({
    status: req.query.status || "all",
    limit: Number(req.query.limit || 50),
  });
  res.json(orders);
});

const updateOrderStatusHandler = asyncHandler(async (req, res) => {
  const order = await updateOrderStatusByAdmin(
    req.params.orderId,
    req.body.status,
  );
  res.json({
    success: true,
    order,
  });
});

const shopSaleHandler = asyncHandler(async (req, res) => {
  const order = await createWalkInShopSale({
    kind: req.body.kind,
    quantity: req.body.quantity,
  });
  res.status(201).json({ success: true, order });
});

const counterOrderHandler = asyncHandler(async (req, res) => {
  const order = await createCounterOrder({
    address: req.body.address,
    quantity: req.body.quantity,
    orderType: req.body.orderType,
  });
  res.status(201).json({ success: true, order });
});

const getPricingHandler = asyncHandler(async (req, res) => {
  const pricing = await getShopPricing();
  res.json({ success: true, pricing });
});

const updatePricingHandler = asyncHandler(async (req, res) => {
  const pricing = await updateShopPricing({
    refillRs: req.body.refillRs,
    newBottleRs: req.body.newBottleRs,
    adminId: req.admin._id,
  });
  res.json({
    success: true,
    message: "Shop prices updated.",
    pricing,
  });
});

const listExpensesHandler = asyncHandler(async (req, res) => {
  const expenses = await listShopExpenses({
    day: req.query.today === "1" ? new Date() : undefined,
  });
  res.json(expenses);
});

const addExpenseHandler = asyncHandler(async (req, res) => {
  const expense = await addShopExpense({
    name: req.body.name,
    amount: req.body.amount,
    adminId: req.admin._id,
  });
  res.status(201).json({ success: true, expense });
});

const streamEventsHandler = asyncHandler(async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const send = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  send({ type: "connected", at: new Date().toISOString() });

  const onEvent = (event) => send(event);
  adminEventBus.on("admin-event", onEvent);

  const heartbeat = setInterval(() => {
    send({ type: "heartbeat", at: new Date().toISOString() });
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    adminEventBus.off("admin-event", onEvent);
  });
});

module.exports = {
  superAdminRegisterValidation,
  adminLoginValidation,
  adminVerifyOtpValidation,
  updateStatusValidation,
  registerSuperAdminHandler,
  loginHandler,
  verifyOtpHandler,
  dashboardHandler,
  listOrdersHandler,
  updateOrderStatusHandler,
  shopSaleValidation,
  expenseValidation,
  shopSaleHandler,
  counterOrderValidation,
  counterOrderHandler,
  listExpensesHandler,
  addExpenseHandler,
  updatePricingValidation,
  getPricingHandler,
  updatePricingHandler,
  streamEventsHandler,
};