import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-rubik)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#07b07a",
          600: "#059669",
          700: "#047857",
          800: "#0f766e",
          900: "#064e3b",
        },
        ink: {
          900: "#111827",
          700: "#374151",
          500: "#6b7280",
          400: "#8c8e98",
        },
      },
      boxShadow: {
        card: "0 4px 20px -4px rgba(17, 24, 39, 0.08)",
        "card-hover": "0 12px 30px -8px rgba(7, 176, 122, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
