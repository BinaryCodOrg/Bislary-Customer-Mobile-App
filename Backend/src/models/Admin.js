const mongoose = require("mongoose");

/**
 * Web Admin Portal accounts — MongoDB collection: AdminTable
 * Separate from mobile app `users` collection.
 */
const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    /** Bcrypt hash only — never plain text. */
    Password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Admin", "SuperAdmin"],
      default: "Admin",
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "AdminTable",
  },
);

adminSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.Password;
    delete ret.password;
    return ret;
  },
});

const Admin = mongoose.model("Admin", adminSchema);

module.exports = {
  Admin,
};