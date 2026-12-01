import "dotenv/config";
import { env, miniAppUrlValid } from "../src/config/env.js";
import { setMenuButton } from "../src/services/botChat.js";

// ============================================================
// Bot chatidagi doimiy "Menyu" tugmasini Mini App'ga ulaydi
//   npm run telegram:menu
//
// Kerak: TELEGRAM_BOT_TOKEN va MINI_APP_URL (HTTPS).
// Xuddi shu ishni BotFather orqali ham qilish mumkin:
//   /mybots -> bot -> Bot Settings -> Menu Button
// ============================================================

async function main(): Promise<void> {
  if (!env.telegram.botToken) {
    console.error("✗ TELEGRAM_BOT_TOKEN bo'sh. .env ni to'ldiring.");
    process.exit(1);
  }
  if (!miniAppUrlValid) {
    console.error(`✗ Mini App manzili HTTPS bo'lishi shart. Hozir: "${env.miniApp.url}"`);
    console.error("  .env ga yozing:  MINI_APP_URL=https://...");
    process.exit(1);
  }

  const state = await setMenuButton();

  if (state === "SENT") {
    console.log(`✓ Menyu tugmasi o'rnatildi: ${env.miniApp.url}`);
    console.log("  Telegram'da bot chatini yopib qayta oching.");
    return;
  }

  console.error(`✗ O'rnatilmadi (${state}). Yuqoridagi log'ga qarang.`);
  process.exit(1);
}

main().catch((error) => {
  console.error("✗ Xato:", error instanceof Error ? error.message : error);
  process.exit(1);
});
