const { app } = require("./app");
const { connectDatabase } = require("./config/database");
const { env } = require("./config/env");
const { ensureSeedData } = require("./services/seedService");

async function startServer() {
  try {
    await connectDatabase();

    if (env.autoSeed) {
      await ensureSeedData();
    }

    app.listen(env.port, () => {
      console.log(`Backend listening on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start backend", error);
    process.exit(1);
  }
}

module.exports = {
  startServer,
};
