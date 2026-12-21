/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#E50914',
        'primary-hover': '#C80812',
        background: '#101827',
        surface: '#243044',
        'surface-hover': '#2D3C55',
        'text-main': '#F9FAFB',
        rating: '#FACC15',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
