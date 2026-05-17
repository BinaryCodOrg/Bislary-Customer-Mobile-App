const { connectDatabase, disconnectDatabase } = require("../config/database");
const { reseedData } = require("../services/seedService");

async function runSeed() {
  try {
    await connectDatabase();
    const user = await reseedData();
    console.log(`Seed completed for ${user.phone}`);
  } catch (error) {
    console.error("Seed failed", error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

runSeed();
