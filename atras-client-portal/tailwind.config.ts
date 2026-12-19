import type { Config } from "tailwindcss";

const config: Config = {
  // hover: styles only on devices that can hover — prevents iOS/Android "sticky hover"
  // where the first tap only triggers :hover and a second tap is needed to click.
  future: { hoverOnlyWhenSupported: true },
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Phones held sideways: wide-ish but very short viewports
      screens: { short: { raw: "(orientation: landscape) and (max-height: 500px)" } },
      fontFamily: {
        sans: ["\"Inter Variable\"", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        brand: {
          50: "#eff4ff",
          100: "#dbe7ff",
          200: "#bfd3fe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#0f2f8f",
          900: "#0a1f5c",
          950: "#071544",
        },
        ink: "#0a1f5c",
        night: "#060913",
        accent: {
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#0284c7",
        },
      },
      boxShadow: {
        card: "0 12px 36px -16px rgba(10,31,92,.28), inset 0 1px 0 #fff",
        lift: "0 24px 48px -18px rgba(29,78,216,.45), inset 0 1px 0 #fff",
        pop: "0 30px 90px -20px rgba(10,31,92,.5)",
        btn: "0 10px 26px -10px rgba(10,31,92,.8)",
      },
      keyframes: {
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "20%,60%": { transform: "translateX(-6px)" },
          "40%,80%": { transform: "translateX(6px)" },
        },
        drift: {
          "0%,100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(46px,-30px,0) scale(1.16)" },
        },
        eq: { "0%,100%": { transform: "scaleY(.4)" }, "50%": { transform: "scaleY(1)" } },
        sheen: { from: { transform: "translateX(-120%)" }, to: { transform: "translateX(220%)" } },
        pulseRing: { "0%": { boxShadow: "0 0 0 0 rgba(37,99,235,.5)" }, "100%": { boxShadow: "0 0 0 12px rgba(37,99,235,0)" } },
      },
      animation: {
        shake: "shake 0.35s ease-in-out",
        drift: "drift 18s ease-in-out infinite",
        eq: "eq 1.6s ease-in-out infinite",
        "pulse-ring": "pulseRing 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
