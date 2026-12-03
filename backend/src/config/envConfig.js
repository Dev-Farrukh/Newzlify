import "dotenv/config";

const required = ["PORT", "MONGO_URI", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];
const defaults = { NODE_ENV: "development", JWT_ACCESS_EXPIRES_IN: "15m", JWT_REFRESH_EXPIRES_IN: "7d", CLIENT_ORIGIN: "http://localhost:5173" };

const env = required.reduce((acc, key) => {
  const val = process.env[key]?.trim();
  if (!val) throw new Error(`${key} environment variable is missing`);
  return { ...acc, [key]: val };
}, {});

for (const [key, fallback] of Object.entries(defaults)) env[key] = process.env[key]?.trim() || fallback;

export default Object.freeze(env);
