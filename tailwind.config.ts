import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"]
      },
      colors: {
        /* Canvas / surface */
        canvas: "#fafaf7",
        surface: "#ffffff",
        /* Ink scale */
        ink: "#1a1f2e",
        "ink-soft": "#4a5168",
        "ink-mute": "#8a90a3",
        /* Border */
        line: "#e8e6e0",
        "line-soft": "#f0eeea",
        /* Category colours */
        dd: "#0f766e",
        "dd-soft": "#ccfbf1",
        mr: "#b45309",
        "mr-soft": "#fef3c7",
        vi: "#b91c1c",
        "vi-soft": "#fee2e2",
        /* Gender */
        boy: "#1e40af",
        girl: "#be185d",
        /* Marker tints */
        "marker-dd": "#14b8a6",
        "marker-mr": "#f59e0b",
        "marker-vi": "#ef4444",
        /* Legacy / accent */
        accent: "#0b7a75",
        warm: "#d97706",
        sky: "#0ea5e9"
      },
      boxShadow: {
        soft: "0 4px 20px rgba(0,0,0,0.08)",
        card: "0 1px 4px rgba(0,0,0,0.06)",
        popup: "0 12px 40px rgba(0,0,0,0.18)"
      }
    }
  },
  plugins: []
};

export default config;
