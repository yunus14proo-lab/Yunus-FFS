"use client";

import { useEffect, useState } from "react";
import { ArrowIcon, PhoneIcon } from "@/components/ui/Icons";
import Marquee from "@/components/ui/Marquee";
import { BRAND } from "@/config/brand";
import { PRODUCTS } from "@/data/products";
import {
  callPhone,
  getTgUser,
  hapticTap,
  isTelegramEnv,
  type TgUser,
} from "@/lib/telegram";
import { isLiveMode } from "@/services/api";
import { useAppStore } from "@/store/useAppStore";
import { countItems, useCartStore } from "@/store/useCartStore";

// ============================================================
// Profil / Sozlamalar
// "Onboarding'ni qayta ko'rish" tugmasi shu yerda
// ============================================================

export default function ProfileScreen() {
  const replayOnboarding = useAppStore((s) => s.replayOnboarding);
  const setTab = useAppStore((s) => s.setTab);
  const lines = useCartStore((s) => s.lines);

  const [user, setUser] = useState<TgUser | null>(null);
  const [inTelegram, setInTelegram] = useState(false);

  useEffect(() => {
    setUser(getTgUser());
    setInTelegram(isTelegramEnv());
  }, []);

  const displayName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") || "Mehmon";

  const rows: {
    id: string;
    icon: string;
    title: string;
    subtitle?: string;
    onClick: () => void;
    accent?: boolean;
  }[] = [
    {
      id: "onboarding",
      icon: "🎬",
      title: "Onboarding'ni qayta ko'rish",
      subtitle: "Tanishtiruv slaydlarini boshidan",
      onClick: () => {
        hapticTap("medium");
        replayOnboarding();
      },
      accent: true,
    },
    {
      id: "menu",
      icon: "📖",
      title: "Menyu",
      subtitle: `${PRODUCTS.length} ta pozitsiya`,
      onClick: () => {
        hapticTap("light");
        setTab("catalog");
      },
    },
    {
      id: "cart",
      icon: "🛒",
      title: "Savat",
      subtitle:
        lines.length > 0 ? `${countItems(lines)} ta mahsulot` : "Hozircha bo'sh",
      onClick: () => {
        hapticTap("light");
        setTab("cart");
      },
    },
    {
      id: "call",
      icon: "📞",
      title: "Operatorga qo'ng'iroq",
      subtitle: BRAND.phonePretty,
      onClick: () => callPhone(BRAND.phoneHref),
    },
  ];

  return (
    <div className="pt-[calc(16px+var(--safe-top))]">
      <div className="px-5">
        <h1 className="display text-[40px] text-ffs-text">
          Profil<span className="text-ember">.</span>
        </h1>
      </div>

      {/* ---------- Foydalanuvchi ---------- */}
      <div className="mx-5 mt-5">
        <div className="panel relative flex items-center gap-4 overflow-hidden p-4">
          <div className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full bg-ffs-ember/22 blur-3xl" />

          <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[20px] bg-ember-grad shadow-ember-sm">
            {user?.photo_url ? (
              <img
                src={user.photo_url}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-display text-[26px] text-black">
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
          </span>

          <div className="relative min-w-0 flex-1">
            <p className="truncate font-display text-[18px] uppercase tracking-wide text-ffs-text">
              {displayName}
            </p>
            <p className="mt-1 truncate text-[12px] text-ffs-faint">
              {user?.username ? `@${user.username}` : "Telegram Mini App"}
            </p>
          </div>
        </div>
      </div>

      {/* ---------- Harakatlar ---------- */}
      <section className="mt-4 space-y-2.5 px-5">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={row.onClick}
            className={`flex w-full items-center gap-3.5 rounded-[20px] border p-3.5 text-left transition-all duration-200 active:scale-[0.985]
                        ${
                          row.accent
                            ? "border-ffs-flame/40 bg-ffs-panel shadow-ember"
                            : "border-ffs-line bg-ffs-panel/70"
                        }`}
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-[19px] ${
                row.accent ? "bg-ember-grad shadow-ember-sm" : "bg-white/6"
              }`}
            >
              {row.icon}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[13.5px] uppercase tracking-wide text-ffs-text">
                {row.title}
              </span>
              {row.subtitle && (
                <span className="mt-0.5 block truncate text-[11.5px] text-ffs-faint">
                  {row.subtitle}
                </span>
              )}
            </span>

            <ArrowIcon className="h-4 w-4 shrink-0 text-ffs-faint" />
          </button>
        ))}
      </section>

      {/* ---------- Brend lentasi ---------- */}
      <div className="mt-7">
        <Marquee items={["Tez", "Issiq", "Qarsildoq", "FFS"]} solid />
      </div>

      {/* ---------- Brend ---------- */}
      <section className="mt-7 px-5">
        <div className="panel relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-14 -bottom-14 h-44 w-44 rounded-full bg-ffs-flame/18 blur-3xl" />

          <h2 className="display relative text-[24px] text-ffs-text">
            {BRAND.name} — <span className="text-ember">{BRAND.tagline}</span>
          </h2>

          <p className="relative mt-3 text-[12.5px] leading-relaxed text-ffs-dim">
            {BRAND.description}
          </p>

          <div className="rule-ember my-4" />

          <div className="relative space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="text-[14px]">🕒</span>
              <span className="text-[12px] font-semibold text-ffs-dim">
                {BRAND.workHours}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="text-[14px]">🛵</span>
              <span className="text-[12px] leading-snug text-ffs-dim">
                {BRAND.deliveryNote}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => callPhone(BRAND.phoneHref)}
            className="btn-ember relative mt-5 w-full"
          >
            <PhoneIcon className="h-4 w-4" />
            {BRAND.phonePretty}
          </button>
        </div>
      </section>

      {/* ---------- Developer holati ---------- */}
      <div className="mt-6 flex flex-wrap justify-center gap-2 px-5">
        <span className="rounded-full border border-white/8 bg-white/4 px-3 py-1.5 font-display text-[9.5px] uppercase tracking-[0.14em] text-ffs-faint">
          {inTelegram ? "Telegram ichida" : "Brauzer rejimi"}
        </span>
        <span className="rounded-full border border-white/8 bg-white/4 px-3 py-1.5 font-display text-[9.5px] uppercase tracking-[0.14em] text-ffs-faint">
          Backend: {isLiveMode() ? "live" : "mock"}
        </span>
      </div>

      <p className="mt-5 text-center font-display text-[9.5px] uppercase tracking-[0.3em] text-ffs-faint">
        {BRAND.name} Mini App · v0.2
      </p>
    </div>
  );
}
