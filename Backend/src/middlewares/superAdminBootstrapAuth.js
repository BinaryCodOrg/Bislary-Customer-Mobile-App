const { env } = require("../config/env");
const { ApiError } = require("../utils/ApiError");

/**
 * Protects backend-only super admin registration (not exposed in WebAdminPortal UI).
 * Send header: x-super-admin-bootstrap-key
 */
function requireSuperAdminBootstrapKey(req, res, next) {
  if (!env.superAdminBootstrapSecret) {
    return next(
      new ApiError(
        503,
        "Super admin registration is disabled. Set SUPER_ADMIN_BOOTSTRAP_SECRET on the server.",
      ),
    );
  }

  const provided =
    req.get("x-super-admin-bootstrap-key") || req.body?.bootstrapKey;

  if (!provided || provided !== env.superAdminBootstrapSecret) {
    return next(new ApiError(403, "Invalid super admin bootstrap key."));
  }

  return next();
}

module.exports = {
  requireSuperAdminBootstrapKey,
};