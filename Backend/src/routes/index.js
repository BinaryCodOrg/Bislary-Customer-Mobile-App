const express = require("express");

const { authMiddleware } = require("../middlewares/auth");
const { adminRouter } = require("./adminRoutes");
const { authRouter } = require("./authRoutes");
const { loyaltyRouter } = require("./loyaltyRoutes");
const { notificationRouter } = require("./notificationRoutes");
const { orderRouter } = require("./orderRoutes");
const { referralRouter } = require("./referralRoutes");
const { rewardRouter } = require("./rewardRoutes");
const { pricingRouter } = require("./pricingRoutes");
const { userRouter } = require("./userRoutes");

const apiRouter = express.Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/pricing", pricingRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use(authMiddleware);
apiRouter.use("/users", userRouter);
apiRouter.use("/loyalty", loyaltyRouter);
apiRouter.use("/rewards", rewardRouter);
apiRouter.use("/orders", orderRouter);
apiRouter.use("/notifications", notificationRouter);
apiRouter.use("/referrals", referralRouter);

module.exports = {
  apiRouter,
};
