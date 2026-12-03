import crypto from "node:crypto";
import { promisify } from "node:util";
import mongoose from "mongoose";

const scryptAsync = promisify(crypto.scrypt);
const MAX_ACTIVE_SESSIONS = 5;

const refreshSessionSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    userAgent: { type: String, default: "unknown", maxlength: 256 },
    ip: { type: String, default: null, maxlength: 64 },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, "Full name is required"], trim: true, minlength: [2, "Full name must be at least 2 characters"], maxlength: [80, "Full name cannot exceed 80 characters"] },
    email: { type: String, required: [true, "Email is required"], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"] },
    password: { type: String, required: [true, "Password is required"], minlength: [8, "Password must be at least 8 characters"], select: false },
    role: { type: String, enum: { values: ["user", "editor", "admin"], message: "Invalid role" }, default: "user" },
    avatar: { type: String, default: null, trim: true },
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    passwordChangedAt: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0, min: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },
    lastLoginAt: { type: Date, default: null },
    refreshTokens: { type: [refreshSessionSchema], default: [], select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { transform: (_doc, ret) => { delete ret.password; delete ret.refreshTokens; delete ret.failedLoginAttempts; delete ret.lockUntil; return ret; } },
  },
);

userSchema.index({ isActive: 1, role: 1 });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scryptAsync(this.password, salt, 64);
  this.password = `${salt}:${derived.toString("hex")}`;
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

/** Verify candidate plaintext password using constant-time scrypt comparison. */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password || typeof candidatePassword !== "string") return false;
  const [salt, keyHex] = this.password.split(":");
  if (!salt || !keyHex) return false;
  const derived = await scryptAsync(candidatePassword, salt, 64);
  const stored = Buffer.from(keyHex, "hex");
  return stored.length === derived.length && crypto.timingSafeEqual(stored, derived);
};

/** Return true while temporary brute-force lockout window is active. */
userSchema.methods.isLocked = function () {
  return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

/** Invalidate tokens issued before the most recent password change. */
userSchema.methods.changedPasswordAfter = function (jwtIssuedAtSec) {
  if (!this.passwordChangedAt || !jwtIssuedAtSec) return false;
  return Math.floor(this.passwordChangedAt.getTime() / 1000) > jwtIssuedAtSec;
};

/** Drop expired sessions and cap retained refresh sessions per user. */
userSchema.methods.addRefreshSession = function (session) {
  const now = Date.now();
  const active = (this.refreshTokens || []).filter((item) => item.expiresAt.getTime() > now);
  this.refreshTokens = [...active.slice(-(MAX_ACTIVE_SESSIONS - 1)), session];
};

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
