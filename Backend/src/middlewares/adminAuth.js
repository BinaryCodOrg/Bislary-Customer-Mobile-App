const { env } = require("../config/env");
const { ApiError } = require("../utils/ApiError");

function requireAdminApiKey(req, res, next) {
  if (!env.adminApiKey) {
    return next(new ApiError(503, "Admin delivery is not configured."));
  }

  const provided = req.get("x-admin-key");
  if (!provided || provided !== env.adminApiKey) {
    return next(new ApiError(403, "Invalid admin key."));
  }

  return next();
}

module.exports = {
  requireAdminApiKey,
};