import User from "../model/user.model.js";
import env from "../config/envConfig.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { getRefreshCookieOptions, hashToken, parseDurationMs, signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60_000;

/** Rotate/persist hashed refresh session, set httpOnly cookie, and return fresh accessToken. */
const issueAuthSession = async (user, req, res) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const expiresAt = new Date(Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN));

  user.addRefreshSession({
    tokenHash: hashToken(refreshToken),
    userAgent: String(req.headers["user-agent"] || "unknown").slice(0, 256),
    ip: String(req.ip || req.socket?.remoteAddress || "").slice(0, 64) || null,
    expiresAt,
  });

  await user.save();
  res.cookie("refreshToken", refreshToken, getRefreshCookieOptions(true));
  return accessToken;
};

/** POST /api/v1/auth/register */
export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body ?? {};
  if (!fullName?.trim() || !email?.trim() || typeof password !== "string" || password.length < 8) {
    throw new ApiError(400, "fullName, valid email, and password (min 8 chars) are required");
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, "Email is already registered");

  const user = new User({ fullName: fullName.trim(), email: normalizedEmail, password });
  const accessToken = await issueAuthSession(user, req, res);

  res.status(201).json({ success: true, message: "Registered successfully", accessToken, user });
});

/** POST /api/v1/auth/login */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email?.trim() || typeof password !== "string" || !password) throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password +refreshTokens +failedLoginAttempts +lockUntil");
  if (user?.isLocked()) {
    const retryMins = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60_000);
    throw new ApiError(423, `Account temporarily locked. Try again in ${retryMins} minute(s).`);
  }

  if (!user || !(await user.comparePassword(password))) {
    if (user) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      await user.save({ validateBeforeSave: false });
    }
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) throw new ApiError(403, "Account is deactivated");

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  const accessToken = await issueAuthSession(user, req, res);

  res.status(200).json({ success: true, message: "Logged in successfully", accessToken, user });
});

/** POST /api/v1/auth/refresh */
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) throw new ApiError(401, "Refresh token is required");

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    res.clearCookie("refreshToken", getRefreshCookieOptions(false));
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  if (decoded.type !== "refresh" || !decoded.sub) throw new ApiError(401, "Invalid refresh token");

  const user = await User.findById(decoded.sub).select("+refreshTokens");
  if (!user || !user.isActive) throw new ApiError(401, "Account not found or deactivated");

  const tokenHash = hashToken(token);
  const session = user.refreshTokens.find((item) => item.tokenHash === tokenHash);

  if (!session) {
    user.refreshTokens = [];
    await user.save({ validateBeforeSave: false });
    res.clearCookie("refreshToken", getRefreshCookieOptions(false));
    throw new ApiError(401, "Refresh token reuse detected. All sessions revoked.");
  }

  user.refreshTokens = user.refreshTokens.filter((item) => item.tokenHash !== tokenHash);
  if (session.expiresAt.getTime() <= Date.now()) {
    await user.save({ validateBeforeSave: false });
    res.clearCookie("refreshToken", getRefreshCookieOptions(false));
    throw new ApiError(401, "Refresh token expired. Please log in again.");
  }

  const accessToken = await issueAuthSession(user, req, res);
  res.status(200).json({ success: true, accessToken });
});

/** POST /api/v1/auth/logout */
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      await User.updateOne({ _id: decoded.sub }, { $pull: { refreshTokens: { tokenHash: hashToken(token) } } });
    } catch {
      // Clear cookie even if token is expired or invalid
    }
  }

  res.clearCookie("refreshToken", getRefreshCookieOptions(false));
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

/** POST /api/v1/auth/logout-all */
export const logoutAll = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $set: { refreshTokens: [] } });
  res.clearCookie("refreshToken", getRefreshCookieOptions(false));
  res.status(200).json({ success: true, message: "Logged out from all devices" });
});

/** GET /api/v1/auth/me */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});
