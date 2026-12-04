/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12382A",
        deep: "#14412F",
        mid: "#1F5A40",
        brand: { DEFAULT: "#2E8B57", dark: "#257347" },
        mint: "#8FD3A6",
        soft: "#E2F1E6",
        tint: "#EEF6F0",
        body: "#46604F",
        pale: "#BFD8C9",
      },
      fontFamily: { sans: ["Inter", "Hind Siliguri", "system-ui", "Segoe UI", "Arial", "sans-serif"] },
      boxShadow: { card: "0 2px 10px rgba(18,56,42,0.07)" },
    },
  },
  plugins: [],
};
