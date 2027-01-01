module.exports = {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        forest: "#0d3b2e",
        mint: "#52d18a",
        mintSoft: "#eefaf3",
        navy: "#0d3b2e",
        marigold: "#52d18a",
        paper: "#f8fcfa",
      },
    },
  },
};
