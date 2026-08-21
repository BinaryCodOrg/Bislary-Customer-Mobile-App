const express = require("express");

const {
  getMeHandler,
  HandleUpdate,
  userUpdateValidate,
} = require("../controllers/userController");
const { validateRequest } = require("../middlewares/validateRequest");

const userRouter = express.Router();

userRouter.get("/me", getMeHandler);
userRouter.patch("/", userUpdateValidate, validateRequest, HandleUpdate);

module.exports = {
  userRouter,
};
