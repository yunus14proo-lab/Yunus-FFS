import type { NextFunction, Request, RequestHandler, Response } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { OrderValidationError } from "../services/orderService.js";

const log = createLogger("http");

// ============================================================
// Xatolarni yagona formatda qaytarish
// ============================================================

export class HttpError extends Error {
  readonly status: number;
  readonly details?: string[];

  constructor(status: number, message: string, details?: string[]) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

/** async route'larni o'rab, rad etilgan promise'ni Express'ga uzatadi */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    ok: false,
    error: "Endpoint topilmadi",
    path: req.originalUrl,
  });
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  // --- Validatsiya xatolari ---
  if (err instanceof ZodError) {
    res.status(400).json({
      ok: false,
      error: "So'rov ma'lumotlari noto'g'ri",
      // zod 4 da ZodError.errors olib tashlangan — o'rniga .issues
      details: err.issues.map((e) => `${e.path.join(".") || "body"}: ${e.message}`),
    });
    return;
  }

  if (err instanceof OrderValidationError) {
    res.status(400).json({ ok: false, error: err.message, details: err.details });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({
      ok: false,
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // --- Kutilmagan xato ---
  const message = err instanceof Error ? err.message : String(err);
  log.error(`${req.method} ${req.originalUrl} — ${message}`);
  if (err instanceof Error && err.stack && !env.isProduction) {
    console.error(err.stack);
  }

  res.status(500).json({
    ok: false,
    error: "Serverda ichki xato",
    // Ishlab chiqarishda tafsilot oshkor qilinmaydi
    ...(env.isProduction ? {} : { detail: message }),
  });
}
