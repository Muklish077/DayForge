/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "sans-serif"]
      },
      colors: {
        ink: "#0F172A",
        brand: "#6366F1",
        violet: "#8B5CF6"
      },
      boxShadow: {
        soft: "0 12px 35px rgba(15, 23, 42, 0.07)"
      }
    }
  },
  plugins: []
};