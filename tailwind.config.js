/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e8f0ff",
          100: "#cfe0ff",
          200: "#9fc2ff",
          300: "#6fa4ff",
          400: "#3f86ff",
          500: "#0f69ff", // primary blue
          600: "#0c53cc",
          700: "#093e99",
          800: "#062966",
          900: "#041533",
        },
        ink: {
          900: "#0a0f1a", // near-black background
          800: "#0f172a",
        },
      },
    },
  },
  plugins: [],
};
