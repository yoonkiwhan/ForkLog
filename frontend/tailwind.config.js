/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Inter, as in Market and Health. "display" stays as a name for headings.
        sans: ["Inter var", "Inter", "system-ui", "sans-serif"],
        display: ["Inter var", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
