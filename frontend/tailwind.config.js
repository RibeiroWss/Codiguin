/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['Fredoka', 'Inter', 'sans-serif'] },
      colors: {
        brand: {
          50: '#F6F1FF',
          100: '#EDE4FF',
          200: '#DCCBFF',
          500: '#7C3AED',
          600: '#6D28D9',
          700: '#5B21B6',
          hero: '#7B35DD',
        },
        ink: { DEFAULT: '#1B1B33', soft: '#6B7280' },
        canvas: '#D2D7E8',
        line: '#B9C1DA',
      },
    },
  },
  plugins: [],
};
