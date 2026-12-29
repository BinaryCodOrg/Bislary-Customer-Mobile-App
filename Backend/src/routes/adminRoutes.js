const express = require("express");

const {
  adminLoginValidation,
  dashboardHandler,
  listOrdersHandler,
  loginHandler,
  streamEventsHandler,
  updateOrderStatusHandler,
  updateStatusValidation,
  adminVerifyOtpValidation,
  verifyOtpHandler,
  registerSuperAdminHandler,
  superAdminRegisterValidation,
} = require("../controllers/adminController");
const { adminJwtAuth } = require("../middlewares/adminJwtAuth");
const { adminStreamAuth } = require("../middlewares/adminStreamAuth");
const { requireSuperAdminBootstrapKey } = require("../middlewares/superAdminBootstrapAuth");
const { validateRequest } = require("../middlewares/validateRequest");

const adminRouter = express.Router();

adminRouter.post(
  "/auth/register/super-admin",
  requireSuperAdminBootstrapKey,
  superAdminRegisterValidation,
  validateRequest,
  registerSuperAdminHandler,
);
adminRouter.post("/auth/login", adminLoginValidation, validateRequest, loginHandler);
adminRouter.post(
  "/auth/verify-otp",
  adminVerifyOtpValidation,
  validateRequest,
  verifyOtpHandler,
);
adminRouter.get("/events/stream", adminStreamAuth, streamEventsHandler);

adminRouter.use(adminJwtAuth);
adminRouter.get("/dashboard", dashboardHandler);
adminRouter.get("/orders", listOrdersHandler);
adminRouter.patch(
  "/orders/:orderId/status",
  updateStatusValidation,
  validateRequest,
  updateOrderStatusHandler,
);

module.exports = {
  adminRouter,
};