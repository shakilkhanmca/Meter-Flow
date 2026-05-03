/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#ffffff',
        foreground: '#111111',
        primary: {
          DEFAULT: '#2F8D46', // GFG Green
          hover: '#267338',
        },
        surface: '#f9f9f9',
        border: '#e5e7eb'
      }
    },
  },
  plugins: [],
}
