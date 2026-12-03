import express from "express";
import cookieParser from "cookie-parser";
import env from "./config/envConfig.js";
import authRoutes from "./routes/auth.routes.js";
import { createListingRouter } from "./routes/listing.routes.js";
import { getCombinedOverview } from "./controller/listing.controller.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";

const app = express();
const allowedOrigins = env.CLIENT_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean);

app.set("trust proxy", 1);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (allowedOrigins.includes(origin) || allowedOrigins.includes("*"))) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Vary", "Origin");
  } else if (!origin && allowedOrigins[0]) {
    res.header("Access-Control-Allow-Origin", allowedOrigins[0]);
  }
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

app.get("/", (_req, res) => res.status(200).json({ success: true, service: "newszify-backend" }));
app.get("/api/v1/overview", getCombinedOverview);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/opportunities", createListingRouter("opportunity"));
app.use("/api/v1/hackathons", createListingRouter("hackathon"));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
