import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9eaff",
          400: "#4d9bff",
          500: "#1f7aff",
          600: "#0a5fe0",
          700: "#0748b0",
        },
        ok: { 500: "#16a34a", 100: "#dcfce7" },
        bad: { 500: "#dc2626", 100: "#fee2e2" },
      },
      maxWidth: { app: "480px" },
    },
  },
  plugins: [],
};

export default config;
