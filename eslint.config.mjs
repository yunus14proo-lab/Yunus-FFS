import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

// ============================================================
// ESLint flat config — Next.js 16
// ------------------------------------------------------------
// Next 16 da "next lint" buyrug'i olib tashlangan, shuning uchun
// ESLint to'g'ridan-to'g'ri chaqiriladi: npm run lint
//
// eslint-config-next/core-web-vitals ichida allaqachon bor:
//   @next/next, react, react-hooks, jsx-a11y, import,
//   typescript-eslint (parser + plugin)
// ============================================================

const config = [
  // ---------- Tekshirilmaydigan joylar ----------
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "node_modules/**",
      // Backend alohida loyiha: o'z tsconfig'i bor va Next/React
      // qoidalari unga mos kelmaydi.
      "backend/**",
      "next-env.d.ts",
    ],
  },

  // ---------- Next.js tavsiya qiladigan qoidalar ----------
  ...nextCoreWebVitals,

  // ---------- Loyihaga xos sozlamalar ----------
  {
    // Faqat TS/TSX: @typescript-eslint plugini eslint-config-next
    // tomonidan aynan shu fayllar uchun ro'yxatdan o'tkazilgan.
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      // --------------------------------------------------
      // O'zbek tilidagi apostrof: qo'shish, bo'lsa, so'm...
      // Matndagi ' ni &apos; ga aylantirish kodni o'qib
      // bo'lmas holga keltiradi, React esa uni to'g'ri
      // chiqaradi. Shuning uchun faqat haqiqatan ham JSX
      // xatosidan darak beradigan belgilar tekshiriladi.
      // --------------------------------------------------
      "react/no-unescaped-entities": [
        "error",
        {
          forbid: [
            { char: ">", alternatives: ["&gt;"] },
            { char: "}", alternatives: ["&#125;"] },
          ],
        },
      ],

      // --------------------------------------------------
      // Effect ichida setState — maslahat sifatida qoldirildi.
      //
      // Loyihada bu ataylab ishlatilgan joylar bor:
      //   - Telegram SDK faqat brauzerda mavjud, shuning uchun
      //     getTgUser() effect ichida o'qiladi (HomeScreen,
      //     ProfileScreen);
      //   - sheet / story ochilganda holatni tiklash
      //     (ProductSheet, StoryViewer).
      //
      // Ular ishlayapti, lekin kelajakda useSyncExternalStore
      // yoki `key` orqali qayta yozish mumkin — shuning uchun
      // "error" emas, "warn".
      // --------------------------------------------------
      "react-hooks/set-state-in-effect": "warn",

      // Ishlatilmagan o'zgaruvchilar — xato emas, ogohlantirish.
      // "_" bilan boshlanganlari ataylab tashlab ketilgan deb
      // hisoblanadi.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],

      // Mahsulot rasmlari statik public/ dan olinadi va
      // next.config.mjs da images.unoptimized: true qilingan,
      // shuning uchun oddiy <img> ataylab ishlatilgan.
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;
