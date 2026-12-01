import { env, miniAppUrlValid } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { callBotApi } from "./telegram.js";

const log = createLogger("bot");

// ============================================================
// Bot bilan shaxsiy suhbat (mijoz tomoni)
// ------------------------------------------------------------
// Oshxona guruhiga yuboriladigan cheklar telegram.ts da.
// Bu fayl esa foydalanuvchi botga yozganda javob berish uchun.
//
// telegram.ts dagi kabi: bu yerdagi funksiyalar HECH QACHON
// exception tashlamaydi — webhook har doim 200 qaytarishi kerak.
// ============================================================

/** /start javobi (HTML parse_mode) */
export const WELCOME_TEXT =
  `🍗 <b>FFS'ga xush kelibsiz!</b>\n\n` +
  `Eng mazali va qarsildoq chicken, issiq burgerlar va foydali ` +
  `kombolar sizni kutmoqda.\n\n` +
  `Buyurtma berish uchun pastdagi tugmani bosing 👇`;

const OPEN_BUTTON_TEXT = "🍗 Menyuni ochish";

export type SendState = "SENT" | "SKIPPED" | "FAILED";

/**
 * Mini App'ni ochadigan inline tugma.
 *
 * MUHIM: Telegram `web_app` tugmasini faqat HTTPS manzil bilan va
 * faqat SHAXSIY chatda qabul qiladi. Shart bajarilmasa tugmasiz
 * (yoki oddiy havolali) xabar yuboramiz — bot ishlashdan to'xtamaydi.
 */
function buildOpenKeyboard(isPrivate: boolean): Record<string, unknown> | null {
  if (!miniAppUrlValid) return null;

  if (isPrivate) {
    return {
      inline_keyboard: [[{ text: OPEN_BUTTON_TEXT, web_app: { url: env.miniApp.url } }]],
    };
  }

  // Guruhda web_app tugmasi ishlamaydi — oddiy havola qoldiramiz.
  return {
    inline_keyboard: [[{ text: OPEN_BUTTON_TEXT, url: env.miniApp.url }]],
  };
}

/**
 * Foydalanuvchi /start yozganda kutib oluvchi xabarni yuboradi.
 * Token bo'lmasa SKIPPED, Telegram xato qaytarsa FAILED.
 */
export async function sendWelcome(
  chatId: number | string,
  isPrivate = true,
): Promise<SendState> {
  if (!env.telegram.botToken) {
    log.warn(`/start javobi yuborilmadi (SKIPPED) — TELEGRAM_BOT_TOKEN bo'sh.`);
    return "SKIPPED";
  }

  if (!miniAppUrlValid) {
    log.warn(
      `Mini App manzili HTTPS emas ("${env.miniApp.url}") — ` +
        `xabar tugmasiz yuboriladi. MINI_APP_URL ni to'g'rilang.`,
    );
  }

  const keyboard = buildOpenKeyboard(isPrivate);

  try {
    await callBotApi("sendMessage", {
      chat_id: chatId,
      text: WELCOME_TEXT,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(keyboard ? { reply_markup: keyboard } : {}),
    });

    log.info(`/start javobi yuborildi`, { chatId: String(chatId) });
    return "SENT";
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    log.error(`/start javobi yuborilmadi (FAILED): ${reason}`);
    return "FAILED";
  }
}

/**
 * Bot chatidagi doimiy "Menyu" tugmasini Mini App'ga ulaydi.
 * chatId berilmasa — barcha shaxsiy chatlar uchun standart tugma.
 * Buni BotFather orqali qo'lda ham qilish mumkin.
 */
export async function setMenuButton(chatId?: number | string): Promise<SendState> {
  if (!env.telegram.botToken) return "SKIPPED";
  if (!miniAppUrlValid) {
    log.warn(`Menyu tugmasi o'rnatilmadi — Mini App manzili HTTPS emas.`);
    return "SKIPPED";
  }

  try {
    await callBotApi("setChatMenuButton", {
      ...(chatId !== undefined ? { chat_id: chatId } : {}),
      menu_button: {
        type: "web_app",
        text: "Menyu",
        web_app: { url: env.miniApp.url },
      },
    });
    return "SENT";
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    log.error(`Menyu tugmasi o'rnatilmadi: ${reason}`);
    return "FAILED";
  }
}
