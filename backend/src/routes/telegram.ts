import { Router } from "express";
import { env } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { asyncHandler } from "../middleware/errors.js";
import { STATUS_EMOJI, STATUS_LABELS } from "../services/orderService.js";
import { changeOrderStatus } from "../services/statusService.js";
import { sendWelcome } from "../services/botChat.js";
import { answerCallback, parseCallbackData } from "../services/telegram.js";
import { formatOrderCode } from "../types/index.js";

const log = createLogger("webhook");

export const telegramRouter: Router = Router();

// ============================================================
// POST /api/telegram/webhook
// ------------------------------------------------------------
// Oshxona guruhidagi tugmalar (callback_query) shu yerga tushadi.
// Webhook'ni o'rnatish:  npm run telegram:setup
//
// MUHIM: Telegram qayta-qayta yubormasligi uchun har doim 200 qaytaramiz.
// Ichki xatolar log qilinadi, lekin javob 200 bo'lib qolaveradi.
// ============================================================

interface CallbackQuery {
  id: string;
  data?: string;
  from?: { id: number; username?: string; first_name?: string };
  message?: { message_id: number; chat: { id: number } };
}

interface Update {
  update_id: number;
  callback_query?: CallbackQuery;
  message?: { text?: string; chat: { id: number; type: string; title?: string } };
}

/**
 * "/start", "/start payload", "/start@ffs_bot" — hammasi /start.
 * Boshqa buyruqning prefiksi ("/startup") tasodifan tushib qolmasligi uchun
 * keyingi belgi bo'shliq yoki @ ekanini tekshiramiz.
 */
function isStartCommand(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed.startsWith("/start")) return false;
  const rest = trimmed.slice("/start".length);
  return rest === "" || rest.startsWith(" ") || rest.startsWith("@");
}

telegramRouter.post(
  "/telegram/webhook",
  asyncHandler(async (req, res) => {
    // --- 1. Maxfiy kalitni tekshirish ---
    if (env.telegram.webhookSecret) {
      const provided = req.get("x-telegram-bot-api-secret-token") ?? "";
      if (provided !== env.telegram.webhookSecret) {
        log.warn("Webhook: noto'g'ri secret token bilan so'rov keldi");
        res.status(401).json({ ok: false });
        return;
      }
    }

    const update = req.body as Update;

    // --- 2. Chat id ni topishga yordam (guruhda /id yozilsa) ---
    if (update.message?.text?.trim().startsWith("/id")) {
      log.info(
        `Chat id so'raldi: ${update.message.chat.id} (${update.message.chat.title ?? update.message.chat.type})`,
      );
    }

    // --- 3. /start — kutib oluvchi xabar + Mini App tugmasi ---
    const message = update.message;
    if (message?.text && isStartCommand(message.text)) {
      // sendWelcome hech qachon xato tashlamaydi, lekin javobni
      // kutib o'tirmasdan ham 200 qaytarishimiz mumkin emas —
      // Telegram bir vaqtning o'zida bitta so'rovni kutadi.
      const state = await sendWelcome(
        message.chat.id,
        message.chat.type === "private",
      );
      if (state !== "SENT") {
        log.warn(`/start javobi holati: ${state} (chat ${message.chat.id})`);
      }
      res.json({ ok: true });
      return;
    }

    // --- 4. Tugma bosilgan bo'lsa ---
    const callback = update.callback_query;
    if (!callback?.data) {
      res.json({ ok: true });
      return;
    }

    const parsed = parseCallbackData(callback.data);
    if (!parsed) {
      await answerCallback(callback.id, "Tugma eskirgan");
      res.json({ ok: true });
      return;
    }

    const actorId = callback.from?.id;
    const actor = actorId ? `telegram:${actorId}` : "telegram:unknown";

    try {
      const result = await changeOrderStatus({
        orderId: parsed.orderId,
        to: parsed.status,
        actor,
      });

      if (result.ok) {
        const code = formatOrderCode(result.order.number);
        await answerCallback(
          callback.id,
          `${STATUS_EMOJI[parsed.status]} ${code} — ${STATUS_LABELS[parsed.status]}`,
        );
      } else {
        // Ruxsat etilmagan o'tish / allaqachon shu holatda / topilmadi
        await answerCallback(callback.id, result.message, true);
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      log.error(`Webhook ishlov berishda xato: ${reason}`);
      await answerCallback(callback.id, "Xatolik yuz berdi, qayta urinib ko'ring", true);
    }

    // Telegram uchun har doim 200
    res.json({ ok: true });
  }),
);
