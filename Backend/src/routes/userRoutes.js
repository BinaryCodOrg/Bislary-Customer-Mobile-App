const express = require("express");

const {
  getMeHandler,
  HandleUpdate,
  userUpdateValidate,
  registerPushTokenValidation,
  registerPushTokenHandler,
} = require("../controllers/userController");
const { validateRequest } = require("../middlewares/validateRequest");

const userRouter = express.Router();

userRouter.get("/me", getMeHandler);
userRouter.patch("/", userUpdateValidate, validateRequest, HandleUpdate);
userRouter.post(
  "/push-token",
  registerPushTokenValidation,
  validateRequest,
  registerPushTokenHandler,
);

module.exports = {
  userRouter,
};
