/** @type {import('tailwindcss').Config} */
// ViecHub palette, a job-board green (TopCV-style): emerald and green share one scale so every screen follows it.
// 600 (#00873d) is the darkest green that still reads as bright; it passes 4.5:1 with white text.
const brand = {
  50: '#ebf8f0',
  100: '#d2f0de',
  200: '#a6e0bf',
  300: '#6fcb98',
  400: '#2fb873',
  500: '#00b14f',
  600: '#00873d',
  700: '#006e32',
  800: '#0b5a2d',
  900: '#0d4426',
  950: '#08301b',
};

export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#00873d',
        'primary-dark': '#006e32',
        'primary-light': '#ebf8f0',
        secondary: '#2e6be6',
        'accent-gold': '#f5a623',
        background: '#f3f5f7',
        emerald: brand,
        green: brand,
        charcoal: { DEFAULT: '#212f3f', surface: '#2b3a4b', ink: '#ffffff', muted: '#a8b3bf' },
        field: { DEFAULT: '#f3f5f7' },
      },
      fontFamily: { sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
