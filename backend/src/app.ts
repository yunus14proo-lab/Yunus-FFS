// Zod xato xabarlarini o'zbekchaga o'tkazadi (nojo'ya ta'sir uchun,
// birinchi parse'dan oldin bajarilishi kerak).
import "./lib/zodUz.js";

import cors from "cors";
import express from "express";
import type { Express } from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { createLogger } from "./lib/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { buildCorsOptions } from "./middleware/security.js";
import { healthRouter } from "./routes/health.js";
import { menuRouter } from "./routes/menu.js";
import { ordersRouter } from "./routes/orders.js";
import { telegramRouter } from "./routes/telegram.js";

const log = createLogger("http");

export function createApp(): Express {
  const app = express();

  // Reverse proxy (nginx, Railway, Render) orqasida req.ip to'g'ri bo'lishi uchun
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  // --- Xavfsizlik sarlavhalari ---
  app.use(
    helmet({
      // API JSON qaytaradi, sahifa emas — CSP kerak emas
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  // --- CORS ---
  app.use(cors(buildCorsOptions()));

  // --- Body parser ---
  app.use(express.json({ limit: "256kb" }));

  // --- So'rovlarni log qilish ---
  app.use((req, res, next) => {
    const started = Date.now();
    res.on("finish", () => {
      // /health ni log qilmaymiz — monitoring shovqin qilmasin
      if (req.path === "/health" || req.path === "/api/health") return;
      log.info(
        `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`,
      );
    });
    next();
  });

  // --- Routelar ---
  app.use("/api", menuRouter);
  app.use("/api", ordersRouter);
  app.use("/api", telegramRouter);
  app.use("/api", healthRouter);
  app.use("/", healthRouter); // /health

  app.get("/", (_req, res) => {
    res.json({
      ok: true,
      service: "FFS Backend API",
      brand: env.brand.name,
      docs: "/api/menu, /api/orders, /health",
    });
  });

  // --- 404 va xatolar (eng oxirida) ---
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
