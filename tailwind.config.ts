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
        brand: {
          50: "#edfcf5",
          100: "#d3f8e6",
          200: "#aaf0d1",
          300: "#73e3b6",
          400: "#3ace96",
          500: "#1D9E75",
          600: "#0f9166",
          700: "#0c7454",
          800: "#0c5c44",
          900: "#0b4b39",
          950: "#042a20",
        },
        surface: {
          DEFAULT: "#000000",
          50: "#FAFAFA",
          100: "#f5f5f5",
          200: "#e5e5e5",
          300: "#d4d4d4",
          400: "#888888",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
          950: "#000000",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "Fira Code", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
