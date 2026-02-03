import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ["var(--font-cairo)", "Noto Sans Arabic", "sans-serif"],
      },
      colors: {
        gov: {
          header: "#0f3d6b",
          headerLight: "#155a8a",
          primary: "#0f3d6b",
          accent: "#1e6bb8",
          success: "#0d9488",
          warning: "#d97706",
          danger: "#dc2626",
        },
      },
    },
  },
  plugins: [],
};

export default config;
