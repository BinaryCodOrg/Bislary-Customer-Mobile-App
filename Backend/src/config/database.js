const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const { env } = require("./env");

let memoryServer;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = env.mongodbUri || (await getMemoryMongoUri());

  await mongoose.connect(mongoUri);

  return mongoose.connection;
}

async function getMemoryMongoUri() {
  if (!memoryServer) {
    memoryServer = await MongoMemoryServer.create();
  }

  return memoryServer.getUri();
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
