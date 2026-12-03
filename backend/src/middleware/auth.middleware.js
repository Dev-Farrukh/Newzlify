import User from "../model/user.model.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { verifyAccessToken } from "../utils/jwt.js";

/** Authenticate requests via Bearer access token and attach active user to req.user. */
export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : req.cookies?.accessToken;
  if (!token) throw new ApiError(401, "Authentication required");

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }

  if (decoded.type !== "access" || !decoded.sub) throw new ApiError(401, "Invalid token type");

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) throw new ApiError(401, "Account not found or deactivated");
  if (user.changedPasswordAfter(decoded.iat)) throw new ApiError(401, "Password recently changed. Please log in again.");

  req.user = user;
  next();
});

/** Restrict route access to specific user roles. */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) throw new ApiError(403, "Insufficient permissions");
  next();
};
