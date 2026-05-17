const express = require("express");

const { getMeHandler } = require("../controllers/userController");

const userRouter = express.Router();

userRouter.get("/me", getMeHandler);

module.exports = {
  userRouter,
};
