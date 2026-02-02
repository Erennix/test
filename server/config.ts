import fs from "fs";
import path from "path";

const configPath = path.resolve(process.cwd(), "config.json");

export interface AppConfig {
  redisIp: string;
  redisPort: number;
  redisUser: string;
  redisPassword: string;
  adminPassword: string;
  sessionSecret: string;

  cloudinary: {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
  };
}

/**
 * Build config from environment variables
 */
function buildFromEnv(): AppConfig {
  return {
    redisIp: process.env.REDIS_IP || "127.0.0.1",
    redisPort: Number(process.env.REDIS_PORT) || 6379,
    redisUser: process.env.REDIS_USER || "",
    redisPassword: process.env.REDIS_PASSWORD || "",
    adminPassword: process.env.ADMIN_PASSWORD || "admin",
    sessionSecret: process.env.SESSION_SECRET || "secret",

    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
      apiKey: process.env.CLOUDINARY_API_KEY || "",
      apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    },
  };
}

let config: AppConfig;

try {
  if (fs.existsSync(configPath)) {
    const raw = fs.readFileSync(configPath, "utf-8");
    config = JSON.parse(raw) as AppConfig;
    console.log("Loaded config from config.json");
  } else {
    config = buildFromEnv();
    console.log("config.json not found, using environment variables");
  }
} catch (err) {
  console.error("Failed to load config, falling back to env:", err);
  config = buildFromEnv();
}

/**
 * Hard validation (fail fast)
 */
if (!config.sessionSecret) {
  throw new Error("SESSION_SECRET is required");
}

if (
  process.env.NODE_ENV === "production" &&
  (!config.cloudinary.cloudName ||
    !config.cloudinary.apiKey ||
    !config.cloudinary.apiSecret)
) {
  throw new Error("Cloudinary configuration is missing in production");
}

export default config;
