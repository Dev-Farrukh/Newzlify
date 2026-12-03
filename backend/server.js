import app from "./src/app.js";
import env from "./src/config/envConfig.js";
import { connectDB, disconnectDB } from "./src/config/dbConfig.js";

let server;

const startServer = async () => {
  await connectDB();
  server = app.listen(env.PORT, () => console.log(`[Server] Running on port ${env.PORT} (${env.NODE_ENV})`));
};

const shutdown = async (signal) => {
  console.log(`[Server] ${signal} received, shutting down gracefully...`);
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
  process.exit(0);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", (err) => { console.error("[Server] Unhandled rejection:", err); shutdown("unhandledRejection"); });

startServer();
