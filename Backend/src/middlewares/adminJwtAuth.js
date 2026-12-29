const { Admin } = require("../models/Admin");
const {
  assertNotMobileUserToken,
  isPortalAdminRole,
  verifyAdminAccessToken,
} = require("../services/adminAuthService");
const { ApiError } = require("../utils/ApiError");

async function adminJwtAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    console.log(header);
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";

    if (!token) {
      throw new ApiError(401, "Admin token is required");
    }

    const payload = verifyAdminAccessToken(token);
    assertNotMobileUserToken(payload);

    const admin = await Admin.findById(payload.sub);

    if (!admin || !admin.active || !isPortalAdminRole(admin.role)) {
      throw new ApiError(401, "Admin session is invalid");
    }

    req.admin = admin;
    return next();
  } catch (error) {
    return next(error.statusCode ? error : new ApiError(401, "Invalid admin token"));
  }
}

module.exports = {
  adminJwtAuth,
};