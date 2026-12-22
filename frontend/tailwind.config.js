/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pitch: {
          50: "#ecfdf3",
          100: "#d1fadf",
          200: "#a6f4c5",
          300: "#6ce9a6",
          400: "#32d583",
          500: "#12b76a",
          600: "#039855",
          700: "#027a48",
          800: "#05603a",
          900: "#054f31",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.6) translateY(10px)" },
          "60%": { opacity: "1", transform: "scale(1.06) translateY(0)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "rise-in": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) translateX(0)" },
          "50%": { transform: "translateY(-14px) translateX(6px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(10px) scale(1.06)" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(255,255,255,0.35)" },
          "50%": { boxShadow: "0 0 0 14px rgba(255,255,255,0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.75" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        confetti: {
          "0%": { transform: "translateY(0) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(120px) rotate(300deg)", opacity: "0" },
        },
        "photo-pop": {
          "0%": { opacity: "0", transform: "scale(0.4) rotate(calc(var(--rot, 0deg) * 2.5))" },
          "70%": { opacity: "1", transform: "scale(1.08) rotate(calc(var(--rot, 0deg) * 0.8))" },
          "100%": { opacity: "1", transform: "scale(1) rotate(var(--rot, 0deg))" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        "pop-in": "pop-in 0.55s cubic-bezier(.2,1.4,.4,1) both",
        "rise-in": "rise-in 0.5s ease-out both",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float-slow 8s ease-in-out infinite",
        "glow-pulse": "glow-pulse 2.2s ease-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
        flicker: "flicker 1.4s ease-in-out infinite",
        "spin-slow": "spin-slow 12s linear infinite",
        confetti: "confetti 1.8s ease-in forwards",
        "photo-pop": "photo-pop 750ms cubic-bezier(.2,1.4,.4,1) both",
      },
    },
  },
  plugins: [],
};
