import mongoose from "mongoose";
import env from "./envConfig.js";

mongoose.set("strictQuery", true);
mongoose.connection.on("connected", () => console.log(`[DB] Connected to ${mongoose.connection.host}/${mongoose.connection.name}`));
mongoose.connection.on("error", (err) => console.error("[DB] Connection error:", err.message));
mongoose.connection.on("disconnected", () => console.warn("[DB] Disconnected"));

/** Establish MongoDB connection with pooling and fail-fast timeout. */
export const connectDB = async () => {
  try {
    return await mongoose.connect(env.MONGO_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000, socketTimeoutMS: 45000 });
  } catch (err) {
    console.error("[DB] Initial connection failed:", err.message);
    process.exit(1);
  }
};

/** Gracefully close active MongoDB connection. */
export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.connection.close();
};
