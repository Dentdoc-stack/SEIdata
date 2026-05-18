import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f3efe6",
        panel: "#0f172a",
        accent: "#0b7a75",
        warm: "#d97706",
        sky: "#0ea5e9"
      },
      boxShadow: {
        soft: "0 18px 45px -22px rgba(15, 23, 42, 0.45)"
      }
    }
  },
  plugins: []
};

export default config;
