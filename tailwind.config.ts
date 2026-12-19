import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        /* Vyora brand: near-black + orange. "midnight"/"navy" keep their token
           names so existing classes still work; teal stays as a secondary
           supporting accent only (booking success states, focus rings). */
        navy: "#111317",
        navyLight: "#23262D",
        midnight: "#111317",
        cream: "#FBF7F0",
        coral: { DEFAULT: "#D7551D", dark: "#B8430F", ink: "#8F3408", light: "#FDEDE3" },
        blue: { DEFAULT: "#315B7D", light: "#4A7596" },
        teal: { DEFAULT: "#319A9A", dark: "#257A7A", light: "#E6F4F4" },
        mist: "#F5F8FA",
        ink: "#192B3A",
        muted: "#687887",
        line: "#E3EAF0",
        success: { DEFAULT: "#15803D", dark: "#16A34A", light: "#DCFCE7" },
        warning: { DEFAULT: "#B45309", dark: "#D97706", light: "#FEF3C7" },
        danger: { DEFAULT: "#B91C1C", dark: "#DC2626", light: "#FEE2E2" },
        info: { DEFAULT: "#1D4ED8", dark: "#2563EB", light: "#DBEAFE" },
      },
      fontFamily: {
        heading: ["var(--font-manrope)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(17,19,23,0.08), 0 8px 24px rgba(17,19,23,0.06)",
        lift: "0 4px 12px rgba(17,19,23,0.10), 0 16px 40px rgba(17,19,23,0.10)",
        soft: "0 2px 6px rgba(17,19,23,0.05), 0 12px 32px rgba(17,19,23,0.07)",
      },
    },
  },
  plugins: [],
};
export default config;
