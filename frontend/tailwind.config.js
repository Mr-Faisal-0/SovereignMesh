/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#040814",
          900: "#080F24",
          850: "#0B142E",
          800: "#0E1A3A",
          700: "#162654",
        },
        gold: {
          100: "#FAF1D6",
          200: "#F4E5B2",
          300: "#E8C96D",
          400: "#DFBC50",
          500: "#D4AF37",
          600: "#A98824",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(212, 175, 55, 0.18), 0 16px 36px -14px rgba(0, 0, 0, 0.75)",
        "gold-glow": "0 0 28px -6px rgba(212, 175, 55, 0.28)",
      },
      keyframes: {
        "dash-flow": {
          "0%": { strokeDashoffset: "24" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      animation: {
        "dash-flow": "dash-flow 1.4s linear infinite",
      },
    },
  },
  plugins: [],
};
