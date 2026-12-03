import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import env from "../config/envConfig.js";

const JWT_CLAIMS = { issuer: "newszify-api", audience: "newszify-client" };
const UNIT_MS = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

/** Parse compact duration strings (e.g. "15m", "7d") into milliseconds. */
export const parseDurationMs = (value, fallbackMs = 7 * 86_400_000) => {
  const match = String(value ?? "").trim().match(/^(\d+)([smhd])$/i);
  return match ? Number(match[1]) * UNIT_MS[match[2].toLowerCase()] : fallbackMs;
};

/** Generate SHA-256 hex digest for storing refresh tokens safely at rest. */
export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

/** Sign short-lived JWT access token carrying subject and role claims. */
export const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role, type: "access" }, env.JWT_ACCESS_SECRET, { ...JWT_CLAIMS, expiresIn: env.JWT_ACCESS_EXPIRES_IN });

/** Sign long-lived JWT refresh token with unique token identifier (jti). */
export const signRefreshToken = (user, jti = crypto.randomUUID()) =>
  jwt.sign({ sub: user._id.toString(), jti, type: "refresh" }, env.JWT_REFRESH_SECRET, { ...JWT_CLAIMS, expiresIn: env.JWT_REFRESH_EXPIRES_IN });

/** Verify access or refresh JWT with matching issuer/audience constraints. */
export const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET, JWT_CLAIMS);
export const verifyRefreshToken = (token) => jwt.verify(token, env.JWT_REFRESH_SECRET, JWT_CLAIMS);

/** Build httpOnly cookie flags for refresh token transport. */
export const getRefreshCookieOptions = (includeMaxAge = true) => ({
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/v1/auth",
  ...(includeMaxAge ? { maxAge: parseDurationMs(env.JWT_REFRESH_EXPIRES_IN) } : {}),
});
