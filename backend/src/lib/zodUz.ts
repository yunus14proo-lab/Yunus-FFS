import { z } from "zod";

// ============================================================
// Zod xabarlarini o'zbekchalashtirish
// ------------------------------------------------------------
// Bu fayl FAQAT nojo'ya ta'sir uchun import qilinadi:
//     import "./lib/zodUz.js";
//
// Ikki qatlam ishlaydi:
//   1. customError  — eng ko'p uchraydigan "tur mos emas" holatini
//                     to'liq o'zbekcha qilib qaytaradi.
//   2. localeError  — qolgan hamma holatlar uchun zod bilan birga
//                     keladigan rasmiy o'zbek tarjimasi.
//
// customError undefined qaytarsa, zod avtomatik localeError ga
// o'tadi — shuning uchun biz faqat o'zimizga kerakli holatni
// ushlaymiz, qolganiga tegmaymiz.
// ============================================================

/** Kelgan qiymatning turini o'zbekcha nomlash */
function turNomi(value: unknown): string {
  if (value === null) return "bo'sh qiymat (null)";
  if (Array.isArray(value)) return "massiv";
  switch (typeof value) {
    case "undefined":
      return "hech narsa";
    case "string":
      return "matn";
    case "number":
      return Number.isNaN(value) ? "NaN" : "raqam";
    case "boolean":
      return "ha/yo'q qiymati";
    case "object":
      return "obyekt";
    default:
      return typeof value;
  }
}

/** Zod kutgan turni o'zbekcha nomlash */
const KUTILGAN: Record<string, string> = {
  string: "matn",
  number: "raqam",
  boolean: "ha/yo'q qiymati",
  object: "obyekt",
  array: "massiv",
  bigint: "katta butun son",
  date: "sana",
  null: "bo'sh qiymat (null)",
  undefined: "hech narsa",
  nan: "NaN",
};

/**
 * Chegara xabarlari uchun o'lchov birligi.
 * zod'ning o'z uz tarjimasi bu yerda "number" / "string" so'zlarini
 * inglizcha qoldirib ketadi, shuning uchun o'zimiz yozamiz.
 */
function olcham(origin: string): { birlik: string; uzunMi: boolean } {
  switch (origin) {
    case "string":
      return { birlik: "belgi", uzunMi: true };
    case "array":
    case "set":
      return { birlik: "element", uzunMi: true };
    case "map":
      return { birlik: "yozuv", uzunMi: true };
    case "file":
      return { birlik: "bayt", uzunMi: true };
    default:
      return { birlik: "", uzunMi: false };
  }
}

z.config({
  customError: (issue) => {
    // --- Tur mos kelmadi ---
    if (issue.code === "invalid_type") {
      // Maydon umuman yuborilmagan — eng ko'p uchraydigan holat.
      if (issue.input === undefined) {
        return "Bu maydon to'ldirilishi shart";
      }
      if (issue.input === null) {
        return "Bu maydon bo'sh bo'lishi mumkin emas";
      }

      const kutilgan = KUTILGAN[issue.expected] ?? issue.expected;
      return `Noto'g'ri tur: ${kutilgan} kutilgan, ${turNomi(issue.input)} kelgan`;
    }

    // --- Juda kichik / qisqa ---
    if (issue.code === "too_small") {
      const { birlik, uzunMi } = olcham(String(issue.origin));
      const chegara = String(issue.minimum);
      const soz = issue.inclusive ? "kamida" : "dan ko'p";
      if (uzunMi) {
        return issue.inclusive
          ? `Juda qisqa: kamida ${chegara} ${birlik} bo'lishi kerak`
          : `Juda qisqa: ${chegara} ${birlik}dan ko'p bo'lishi kerak`;
      }
      return issue.inclusive
        ? `Juda kichik: ${soz} ${chegara} bo'lishi kerak`
        : `Juda kichik: ${chegara}${soz} bo'lishi kerak`;
    }

    // --- Juda katta / uzun ---
    if (issue.code === "too_big") {
      const { birlik, uzunMi } = olcham(String(issue.origin));
      const chegara = String(issue.maximum);
      if (uzunMi) {
        return issue.inclusive
          ? `Juda uzun: ko'pi bilan ${chegara} ${birlik} bo'lishi kerak`
          : `Juda uzun: ${chegara} ${birlik}dan kam bo'lishi kerak`;
      }
      return issue.inclusive
        ? `Juda katta: ko'pi bilan ${chegara} bo'lishi kerak`
        : `Juda katta: ${chegara}dan kam bo'lishi kerak`;
    }

    // --- Ro'yxatdagi variantlardan biri emas (z.enum, z.literal) ---
    if (issue.code === "invalid_value") {
      const variantlar = issue.values
        .map((v) => (typeof v === "string" ? `"${v}"` : String(v)))
        .join(", ");
      if (issue.values.length === 1) {
        return `Noto'g'ri qiymat. Faqat ${variantlar} bo'lishi mumkin`;
      }
      return `Noto'g'ri qiymat. Mumkin variantlar: ${variantlar}`;
    }

    // Qolganini zod'ning o'z uz tarjimasiga qoldiramiz.
    return undefined;
  },

  // Qolgan hamma xabarlar (too_small, too_big, invalid_value,
  // invalid_format, unrecognized_keys va h.k.) uchun rasmiy
  // o'zbek tarjimasi.
  ...z.locales.uz(),
});
