const dns = require("node:dns");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const { env } = require("./env");

let dnsResolverPatched = false;

function patchDnsResolver() {
  if (dnsResolverPatched) {
    return;
  }

  const originalResolve = dns.promises.resolve.bind(dns.promises);

  dns.promises.resolve = async function (hostname, rrtype) {
    if (rrtype === "SRV" || rrtype === "TXT") {
      const resolver = new dns.Resolver();
      resolver.setServers(["8.8.8.8", "8.8.4.4"]);

      if (rrtype === "SRV") {
        return await new Promise((resolve, reject) => {
          resolver.resolveSrv(hostname, (error, records) => {
            if (error) {
              reject(error);
              return;
            }

            resolve(records);
          });
        });
      }

      return await new Promise((resolve, reject) => {
        resolver.resolveTxt(hostname, (error, records) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(records);
        });
      });
    }

    return originalResolve(hostname, rrtype);
  };

  dnsResolverPatched = true;
}

let memoryServer;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  patchDnsResolver();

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
