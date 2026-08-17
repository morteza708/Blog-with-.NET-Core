import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18120e",
        surface: "#241c17",
        elevated: "#312620",
        paper: "#f6eee2",
        gold: "#e4b15a",
        clay: "#d97657",
        mute: "#b9a894",
      },
      fontFamily: {
        sans: ["var(--font-daftar)", "IRANYekanX", "var(--font-vazir)", "Tahoma", "sans-serif"],
        serif: ["var(--font-daftar)", "IRANYekanX", "var(--font-vazir)", "Tahoma", "sans-serif"],
      },
      boxShadow: {
        card: "0 18px 40px -24px rgba(0, 0, 0, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
