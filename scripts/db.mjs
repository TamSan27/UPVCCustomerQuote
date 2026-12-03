// Local MongoDB for development, no install needed. Data persists in ./data/db.
// Skipped when MONGODB_URI points at your own server (env var or .env.local).
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";

const envFile = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
if (process.env.MONGODB_URI || /^\s*MONGODB_URI\s*=/m.test(envFile)) {
  console.log("MONGODB_URI is set - not starting the local database.");
  setInterval(() => {}, 1 << 30);
} else {
  const dbPath = path.resolve("data/db");
  mkdirSync(dbPath, { recursive: true });
  const server = await MongoMemoryServer.create({
    instance: { ip: "127.0.0.1", port: 27017, dbPath, storageEngine: "wiredTiger" },
  });
  if (server.instanceInfo?.port !== 27017) {
    console.error("Port 27017 is busy. Stop the other process or set MONGODB_URI.");
    await server.stop({ doCleanup: false });
    process.exit(1);
  }
  console.log(`MongoDB ready on ${server.getUri()} (data: ${dbPath})`);
  const stop = async () => { await server.stop({ doCleanup: false }); process.exit(0); };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
