import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        bangla: ["var(--font-bangla)", "system-ui", "sans-serif"]
      },
      colors: {
        page: "rgb(var(--bg-page) / <alpha-value>)",
        surface: "rgb(var(--bg-surface) / <alpha-value>)",
        subtle: "rgb(var(--bg-subtle) / <alpha-value>)",
        border: {
          DEFAULT: "rgb(var(--border) / <alpha-value>)",
          strong: "rgb(var(--border-strong) / <alpha-value>)"
        },
        ink: {
          DEFAULT: "rgb(var(--text-primary) / <alpha-value>)",
          primary: "rgb(var(--text-primary) / <alpha-value>)",
          secondary: "rgb(var(--text-secondary) / <alpha-value>)",
          muted: "rgb(var(--text-muted) / <alpha-value>)",
          faint: "rgb(var(--text-faint) / <alpha-value>)"
        },
        brand: {
          DEFAULT: "rgb(var(--brand) / <alpha-value>)",
          strong: "rgb(var(--brand-strong) / <alpha-value>)",
          on: "rgb(var(--on-brand) / <alpha-value>)"
        },
        "on-brand": "rgb(var(--on-brand) / <alpha-value>)",
        danger: {
          DEFAULT: "rgb(var(--danger) / <alpha-value>)",
          soft: "rgb(var(--danger-soft) / <alpha-value>)",
          on: "rgb(var(--on-danger) / <alpha-value>)",
          text: "rgb(var(--danger-text) / <alpha-value>)"
        },
        "on-danger": "rgb(var(--on-danger) / <alpha-value>)",
        warning: {
          DEFAULT: "rgb(var(--warning) / <alpha-value>)",
          soft: "rgb(var(--warning-soft) / <alpha-value>)",
          on: "rgb(var(--on-warning) / <alpha-value>)",
          text: "rgb(var(--warning-text) / <alpha-value>)"
        },
        "on-warning": "rgb(var(--on-warning) / <alpha-value>)",
        success: {
          DEFAULT: "rgb(var(--success) / <alpha-value>)",
          soft: "rgb(var(--success-soft) / <alpha-value>)",
          on: "rgb(var(--on-success) / <alpha-value>)",
          text: "rgb(var(--success-text) / <alpha-value>)"
        },
        "on-success": "rgb(var(--on-success) / <alpha-value>)",
        "focus-ring": "rgb(var(--focus-ring) / <alpha-value>)"
      }
    }
  },
  plugins: []
};

export default config;
