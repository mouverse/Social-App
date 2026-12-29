import { resolve } from "node:path";
import { config } from "dotenv";

export const NODE_ENV = process.env.NODE_ENV || "development";
config({ path: resolve(process.cwd(), `.env.${NODE_ENV}`), quiet: true });

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing env variable: ${key}`);
  return value;
};

export const PORT = Number(process.env.PORT || 3000);
export const ORIGINS = process.env.ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean) ?? [];
export const DB_URI = required("DB_URI");
export const REDIS_URI = required("REDIS_URI");

export const USER_ACCESS_TOKEN_SECRET = required("USER_ACCESS_TOKEN_SECRET");
export const USER_REFRESH_TOKEN_SECRET = required("USER_REFRESH_TOKEN_SECRET");
export const ADMIN_ACCESS_TOKEN_SECRET = required("ADMIN_ACCESS_TOKEN_SECRET");
export const ADMIN_REFRESH_TOKEN_SECRET = required("ADMIN_REFRESH_TOKEN_SECRET");
export const ACCESS_TOKEN_TTL = Number(process.env.ACCESS_TOKEN_TTL || 15 * 60);
export const REFRESH_TOKEN_TTL = Number(process.env.REFRESH_TOKEN_TTL || 7 * 24 * 60 * 60);

export const SALT_ROUND = Number(process.env.SALT_ROUND || 12);
export const ENCRYPTION_KEY = Buffer.from(required("ENCRYPTION_KEY"), "hex");
if (ENCRYPTION_KEY.length !== 32) throw new Error("ENCRYPTION_KEY must be 64 hex characters");

export const AWS_REGION = process.env.AWS_REGION || "";
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME || "";
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID || "";
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY || "";

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
export const APP_EMAIL = process.env.APP_EMAIL || "";
export const APP_PASSWORD = process.env.APP_PASSWORD || "";
