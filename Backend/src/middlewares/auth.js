const { User } = require("../models/User");
const { verifyAccessToken } = require("../services/tokenService");
const { ApiError } = require("../utils/ApiError");

async function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";

    if (!token) {
      throw new ApiError(401, "Authentication token is required");
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      throw new ApiError(401, "User session is no longer valid");
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error.statusCode ? error : new ApiError(401, "Invalid token"));
  }
}

module.exports = {
  authMiddleware,
};
