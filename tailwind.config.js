export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      keyframes: {
        slideInOut: {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "10%": { transform: "translateX(0)", opacity: "1" },
          "90%": { transform: "translateX(0)", opacity: "1" },
          "100%": { transform: "translateX(100%)", opacity: "0" },
        },
      },
      animation: {
        slideInOut: "slideInOut 5s ease forwards",
      },
    },
  },
  plugins: [],
};
