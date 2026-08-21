const { asyncHandler } = require("../utils/asyncHandler");
const { formatProfile } = require("../utils/formatters");
const { body } = require("express-validator");
const { User } = require("../models/User");
const { userUpdate } = require("../services/userProvisionService");

const getMeHandler = asyncHandler(async (req, res) => {
  res.json(formatProfile(req.user));
});

let userUpdateValidate = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address"),
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("address").trim().notEmpty().withMessage("Address is required"),
];

const HandleUpdate = asyncHandler(async (req, res) => {
  let { email, phone, name, address } = req.body;
  let user = await userUpdate(email, name, address);

  res.json({
    success: true,
    profile: formatProfile(user),
  });
});

module.exports = {
  getMeHandler,
  HandleUpdate,
  userUpdateValidate,
};
