import dotenv from "dotenv";

dotenv.config();

export type AiProvider = "gemini" | "openai";

function parseIntEnv(value: string | undefined, fallback: number): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const rawProvider = (process.env.AI_PROVIDER || "gemini").trim().toLowerCase();
const aiProvider: AiProvider = rawProvider === "openai" ? "openai" : "gemini";

export const config = {
  port: parseIntEnv(process.env.PORT, 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  adminApiKey: process.env.ADMIN_API_KEY || "",

  // AI
  aiProvider,
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-flash-latest",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",

  // Meta / Messenger
  metaVerifyToken: process.env.META_VERIFY_TOKEN || "my_fanpage_verify_token_123",
  metaPageAccessToken: process.env.META_PAGE_ACCESS_TOKEN || "",
  metaAppSecret: process.env.META_APP_SECRET || "",
  skipSignatureCheck: process.env.SKIP_SIGNATURE_CHECK === "true",

  // Google Sheet
  googleSheetId: (process.env.GOOGLE_SHEET_ID || "").trim(),
  googleSheetName: (process.env.GOOGLE_SHEET_NAME || "LAPTOP").trim(),
  googleSheetGid: (process.env.GOOGLE_SHEET_GID || "").trim(),
  googleServiceAccountPath: (process.env.GOOGLE_SERVICE_ACCOUNT_PATH || "").trim(),
  sheetCacheMinutes: parseIntEnv(process.env.SHEET_CACHE_MINUTES, 3),

  // Shop info & behavior
  shopName: process.env.SHOP_NAME || "Shop của bạn",
  shopAddress: process.env.SHOP_ADDRESS || "",
  shopHotline: process.env.SHOP_HOTLINE || "",
  shopHours: process.env.SHOP_HOURS || "08:00 - 21:00 hàng ngày",
  shopPolicies:
    process.env.SHOP_POLICIES ||
    "Hỗ trợ tư vấn nhiệt tình, kiểm tra hàng trước khi thanh toán.",
  humanHandoverMinutes: parseIntEnv(process.env.HUMAN_HANDOVER_MINUTES, 60),
  maxHistoryMessages: parseIntEnv(process.env.MAX_HISTORY_MESSAGES, 12),
};
