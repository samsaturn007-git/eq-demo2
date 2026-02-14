import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        slateBg: "#fafafc",
        panel: "#ffffff",
        ink: "#0a0a0f",
        ocean: "#0b4ac8",
        mint: "#1ab28a",
        amber: "#f2b33d",
        magenta: {
          DEFAULT: "#F020A7",
          50: "#fef1fa",
          100: "#fde6f6",
          200: "#fccced",
          300: "#fab3e3",
          400: "#f66dd0",
          500: "#F020A7",
          600: "#d11890",
          700: "#b01278",
          800: "#8f0f61",
          900: "#751252"
        }
      },
      boxShadow: {
        panel: "0 1px 2px rgba(0,0,0,0.03), 0 4px 16px rgba(0,0,0,0.04)",
        "panel-lg": "0 2px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
        glow: "0 0 0 1px rgba(240, 32, 167, 0.06), 0 4px 20px rgba(240, 32, 167, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
