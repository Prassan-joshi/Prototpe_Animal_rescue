import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-alt": "var(--surface-alt)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        primary: "var(--primary)",
        "primary-deep": "var(--primary-deep)",
        "primary-tint": "var(--primary-tint)",
        "success-tint": "var(--success-tint)",
        border: "var(--border)",
        "border-input": "var(--border-input)",
        "progress-off": "var(--progress-off)",
        "on-primary": "var(--on-primary)",
      },
      fontFamily: {
        sans: [
          '"Segoe UI Variable Text"',
          '"Segoe UI"',
          "system-ui",
          "-apple-system",
          '"Helvetica Neue"',
          "Inter",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "Consolas",
          "ui-monospace",
          "Menlo",
          "monospace",
        ],
      },
      borderRadius: {
        card: "16px",
        btn: "12px",
      },
      boxShadow: {
        btn: "0 6px 16px rgba(36, 77, 59, 0.18)",
      },
    },
  },
  plugins: [],
};
export default config;
