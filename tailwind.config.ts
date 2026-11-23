import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        bangla: ["var(--font-bangla)", "system-ui", "sans-serif"]
      },
      colors: {
        brand: {
          DEFAULT: "#0f766e",
          dark: "#115e59"
        }
      }
    }
  },
  plugins: []
};

export default config;
