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
        slateBg: "#f5f8ff",
        panel: "#ffffff",
        ink: "#0d1428",
        ocean: "#0b4ac8",
        mint: "#1ab28a",
        amber: "#f2b33d"
      },
      boxShadow: {
        panel: "0 18px 45px rgba(16, 28, 68, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
