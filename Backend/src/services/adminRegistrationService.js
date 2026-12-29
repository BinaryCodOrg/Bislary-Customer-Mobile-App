const bcrypt = require("bcryptjs");

const { Admin } = require("../models/Admin");
const { ApiError } = require("../utils/ApiError");
const { formatAdminSafe } = require("./adminAuthService");

async function registerSuperAdmin({ name, email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();

  if (!name?.trim()) {
    throw new ApiError(400, "Name is required.");
  }

  if (!normalizedEmail) {
    throw new ApiError(400, "Email is required.");
  }

  if (!password || String(password).length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters.");
  }

  const existing = await Admin.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, "An admin with this email already exists.");
  }

  const Password = await bcrypt.hash(String(password), 10);

  const admin = await Admin.create({
    name: name.trim(),
    email: normalizedEmail,
    Password,
    role: "SuperAdmin",
    active: true,
  });

  return formatAdminSafe(admin);
}

module.exports = {
  registerSuperAdmin,
};