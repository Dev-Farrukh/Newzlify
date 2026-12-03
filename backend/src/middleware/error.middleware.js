import env from "../config/envConfig.js";
import { ApiError } from "../utils/apiError.js";

/** Forward unmatched routes as 404 ApiError. */
export const notFoundHandler = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.originalUrl}`));

/** Normalize operational, Mongoose, and JWT errors into consistent JSON responses. */
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details || null;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    details = Object.values(err.errors).map((e) => e.message);
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    message = `${field} already exists`;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}`;
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.NODE_ENV === "development" && statusCode === 500 ? { stack: err.stack } : {}),
  });
};
