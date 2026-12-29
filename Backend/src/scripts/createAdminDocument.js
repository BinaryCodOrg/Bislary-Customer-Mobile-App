/**
 * Insert one admin into AdminTable with bcrypt hashes (no .env admin vars).
 *
 * Usage:
 *   node src/scripts/createAdminDocument.js --name "Usama Faheem Ahmed" --email "you@mail.com" --password "secret"
 */
const bcrypt = require("bcryptjs");

const { connectDatabase, disconnectDatabase } = require("../config/database");
const { Admin } = require("../models/Admin");

function readArg(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1 || !process.argv[index + 1]) {
    return "";
  }
  return process.argv[index + 1];
}

async function main() {
  const name = readArg("--name");
  const email = readArg("--email");
  const password = readArg("--password");
  if (!name || !email || !password) {
    console.error(
      "Missing args. Example:\n  node src/scripts/createAdminDocument.js --name \"Usama\" --email \"admin@example.com\" --password \"your-password\"",
    );
    process.exit(1);
  }

  await connectDatabase();

  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.error("An admin with this email already exists in AdminTable.");
    await disconnectDatabase();
    process.exit(1);
  }

  const Password = await bcrypt.hash(password, 10);

  const doc = await Admin.create({
    name,
    email: email.toLowerCase(),
    Password,
    role: "Admin",
    active: true,
  });

  console.log("Admin created in AdminTable:");
  console.log({
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
  });

  await disconnectDatabase();
}

main().catch(async (error) => {
  console.error(error);
  await disconnectDatabase();
  process.exit(1);
});