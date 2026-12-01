import "dotenv/config";

// ============================================================
// Muhit o'zgaruvchilari — yagona manba
// Har bir Telegram sozlamasi uchun fallback nomlar qo'llab-quvvatlanadi,
// shunda .env ichida qaysi nom yozilganidan qat'i nazar ishlaydi.
// ============================================================

/** Ro'yxatdagi birinchi to'ldirilgan o'zgaruvchini qaytaradi */
function pick(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return "";
}

function num(value: string, fallback: number): number {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

function bool(value: string, fallback = false): boolean {
  if (!value) return fallback;
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

const NODE_ENV = pick("NODE_ENV") || "development";

export const env = {
  nodeEnv: NODE_ENV,
  isProduction: NODE_ENV === "production",
  port: num(pick("PORT"), 4000),

  /** Bo'sh bo'lsa — xotira rejimi (quyidagi `usePrisma` ga qarang) */
  databaseUrl: pick("DATABASE_URL"),

  /** CORS uchun ruxsat etilgan domenlar */
  corsOrigins: pick("CORS_ORIGINS", "CORS_ORIGIN", "FRONTEND_URL")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  telegram: {
    /** Bot tokeni — bir nechta nom qo'llab-quvvatlanadi */
    botToken: pick("TELEGRAM_BOT_TOKEN", "BOT_TOKEN", "FFS_BOT_TOKEN"),
    /** Oshxona guruhi chat id — bir nechta nom qo'llab-quvvatlanadi */
    kitchenChatId: pick(
      "FFS_KITCHEN_CHAT_ID",
      "KITCHEN_CHAT_ID",
      "TELEGRAM_CHAT_ID",
      "TELEGRAM_GROUP_ID",
    ),
    /** Forum guruhidagi mavzu (topic) id — ixtiyoriy */
    threadId: num(pick("FFS_KITCHEN_THREAD_ID", "KITCHEN_THREAD_ID"), 0),
    webhookSecret: pick("TELEGRAM_WEBHOOK_SECRET", "WEBHOOK_SECRET"),
    publicBaseUrl: pick("PUBLIC_BASE_URL", "APP_URL"),
  },

  /** Telegram Mini App (frontend) manzili — /start tugmasi shu yerga olib boradi */
  miniApp: {
    url:
      pick("MINI_APP_URL", "FFS_MINI_APP_URL", "WEB_APP_URL", "TELEGRAM_WEB_APP_URL") ||
      "https://yunus-ffs-fnn1.vercel.app",
  },

  security: {
    adminToken: pick("ADMIN_API_TOKEN", "ADMIN_TOKEN"),
    verifyInitData: bool(pick("VERIFY_TELEGRAM_INIT_DATA")),
    initDataMaxAge: num(pick("INIT_DATA_MAX_AGE"), 86_400),
    orderRateLimitPerMin: num(pick("ORDER_RATE_LIMIT_PER_MIN"), 20),
  },

  brand: {
    name: pick("FFS_BRAND_NAME") || "FFS",
    phone: pick("FFS_PHONE") || "+998200090157",
    workHours: pick("FFS_WORK_HOURS") || "Har kuni 10:00 — 23:00",
  },
} as const;

/** Prisma/PostgreSQL ishlatiladimi yoki xotira rejimi */
export const usePrisma = env.databaseUrl.length > 0;

/** Oshxona guruhiga yuborish sozlanganmi */
export const telegramConfigured =
  env.telegram.botToken.length > 0 && env.telegram.kitchenChatId.length > 0;

/**
 * Telegram Web App tugmasi FAQAT HTTPS manzilni qabul qiladi.
 * Noto'g'ri bo'lsa tugmasiz xabar yuboramiz, bot qulab tushmaydi.
 */
export const miniAppUrlValid = env.miniApp.url.startsWith("https://");

/**
 * Ishga tushganda sozlamalar holatini bir marta chop etish uchun.
 * Maxfiy qiymatlar (token) ochiq ko'rsatilmaydi.
 */
export function describeConfig(
  actualStorage?: "prisma" | "memory",
): Record<string, string> {
  const configured = usePrisma
    ? "PostgreSQL (Prisma)"
    : "XOTIRA (DATABASE_URL bo'sh)";

  // Sozlamada Postgres turgan bo'lsa-yu, amalda xotira ishlayotgan bo'lsa
  // (dev rejimida ulanib bo'lmadi) — buni yashirmaymiz.
  const mismatch =
    actualStorage !== undefined && (actualStorage === "prisma") !== usePrisma;

  return {
    muhit: env.nodeEnv,
    port: String(env.port),
    baza: mismatch
      ? `${configured} → AMALDA: ${actualStorage === "memory" ? "XOTIRA" : "PostgreSQL"}`
      : configured,
    cors: env.corsOrigins.length > 0 ? env.corsOrigins.join(", ") : "(hammasi)",
    botToken: env.telegram.botToken ? "sozlangan ✓" : "bo'sh ✗",
    kitchenChatId: env.telegram.kitchenChatId || "bo'sh ✗",
    miniApp: miniAppUrlValid ? env.miniApp.url : `${env.miniApp.url} (HTTPS emas ✗)`,
    oshxonaGuruhi: telegramConfigured ? "ulangan ✓" : "ulanmagan (SKIPPED)",
    adminToken: env.security.adminToken ? "sozlangan ✓" : "bo'sh ✗",
    initDataTekshiruvi: env.security.verifyInitData ? "yoqilgan" : "o'chirilgan",
  };
}
