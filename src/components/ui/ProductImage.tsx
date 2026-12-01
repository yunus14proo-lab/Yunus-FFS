"use client";

import { useState } from "react";

// ============================================================
// Mahsulot rasmi + "ember orb" fallback
// ------------------------------------------------------------
// Rasm hali public/images/ffs/ ichiga qo'yilmagan bo'lsa (404),
// qorong'i fonda yonayotgan olovli doira ichida emoji ko'rinadi —
// bo'sh joy emas, ataylab qilingan element kabi.
// ============================================================

interface Props {
  src: string;
  emoji: string;
  alt: string;
  className?: string;
  emojiClassName?: string;
  /** FFS yozuvi ko'rinsinmi */
  showWatermark?: boolean;
  priority?: boolean;
}

export default function ProductImage({
  src,
  emoji,
  alt,
  className = "",
  emojiClassName = "text-5xl",
  showWatermark = true,
  priority = false,
}: Props) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Fallback har doim orqa fonda */}
      <div className="orb absolute inset-0" aria-hidden={!failed}>
        <div className="relative z-10 flex flex-col items-center justify-center gap-1">
          <span
            className={`${emojiClassName} drop-shadow-[0_6px_20px_rgba(255,106,0,0.55)]`}
          >
            {emoji}
          </span>
          {showWatermark && (
            <span className="font-display text-[10px] uppercase tracking-[0.42em] text-ffs-flame/70">
              FFS
            </span>
          )}
        </div>

        {/* Pastdan olovli yorug'lik */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ffs-ember/14 to-transparent" />
      </div>

      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Rasm ustidan ham yengil qorong'ilashtirish — matn o'qilishi uchun */}
      {loaded && !failed && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
      )}
    </div>
  );
}
