import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        brand: {
          50: "#eef3fb",
          100: "#d9e4f5",
          200: "#b6cbea",
          300: "#87a8d8",
          400: "#5a84c2",
          500: "#3a65a8",
          600: "#2a4f8f",
          700: "#213f77",
          800: "#1b3263",
          900: "#142650",
          950: "#0b1733",
        },
        accent: {
          300: "#8cc6ee",
          400: "#5aaee6",
          500: "#3d98d6",
          600: "#2b7fbd",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)",
        pop: "0 10px 30px -10px rgba(15, 23, 42, 0.25)",
      },
      keyframes: {
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "20%,60%": { transform: "translateX(-6px)" },
          "40%,80%": { transform: "translateX(6px)" },
        },
      },
      animation: { shake: "shake 0.35s ease-in-out" },
    },
  },
  plugins: [],
};
export default config;
