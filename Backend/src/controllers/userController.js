const { asyncHandler } = require("../utils/asyncHandler");
const { formatProfile } = require("../utils/formatters");
const { body } = require("express-validator");
const { DELIVERY_SOCIETY_IDS } = require("../constants/deliveryAreas");
const {
  buildFormattedAddress,
  validateDeliveryAddress,
} = require("../utils/deliveryAddress");
const { userUpdate } = require("../services/userProvisionService");
const { registerExpoPushToken } = require("../services/pushNotificationService");
const { ApiError } = require("../utils/ApiError");

const getMeHandler = asyncHandler(async (req, res) => {
  res.json(formatProfile(req.user));
});

let userUpdateValidate = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("deliverySociety")
    .trim()
    .isIn(DELIVERY_SOCIETY_IDS)
    .withMessage("Invalid delivery society"),
  body("addressLine")
    .trim()
    .isLength({ min: 5 })
    .withMessage("Address line must be at least 5 characters"),
];

function parseOptionalCoordinate(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : NaN;
}

const HandleUpdate = asyncHandler(async (req, res) => {
  if (req.body.email && req.user.email && req.body.email !== req.user.email) {
    throw new ApiError(400, "Email cannot be changed from this form.");
  }

  const { name, deliverySociety, addressLine } = req.body;
  const latitude = parseOptionalCoordinate(req.body.latitude);
  const longitude = parseOptionalCoordinate(req.body.longitude);

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    throw new ApiError(400, "Invalid map coordinates.");
  }

  const addressError = validateDeliveryAddress({
    deliverySociety,
    addressLine,
    latitude,
    longitude,
  });

  if (addressError) {
    throw new ApiError(400, addressError);
  }

  const address = buildFormattedAddress({
    deliverySociety,
    addressLine,
    latitude,
    longitude,
  });

  const result = await userUpdate(
    req.user._id,
    name,
    address,
    deliverySociety,
    addressLine,
    latitude,
    longitude,
  );

  if (!result.success) {
    throw new ApiError(404, result.message || "User not found");
  }

  res.json({
    success: true,
    profile: formatProfile(result.user),
  });
});

const registerPushTokenValidation = [
  body("token").trim().notEmpty().withMessage("Push token is required"),
];

const registerPushTokenHandler = asyncHandler(async (req, res) => {
  const result = await registerExpoPushToken(req.user._id, req.body.token);
  if (!result.ok) {
    throw new ApiError(400, "Invalid Expo push token.");
  }
  res.json({ success: true });
});

module.exports = {
  getMeHandler,
  HandleUpdate,
  userUpdateValidate,
  registerPushTokenValidation,
  registerPushTokenHandler,
};
