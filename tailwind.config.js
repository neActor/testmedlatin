/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        warm: {
          bg: '#F5F3EF',
          card: '#FCFBF8',
          surface: '#EEECE6',
          border: '#E4E1DB',
          text: '#353535',
          muted: '#77746E'
        },
        medic: {
          50: '#F0F7F7',
          100: '#DFEFEF',
          200: '#C1E0DF',
          300: '#92C6C5',
          400: '#5BA4A3',
          500: '#328180',
          600: '#276C6B',
          700: '#1F5554',
          800: '#184241',
          900: '#123030',
        }
      }
    },
  },
  plugins: [],
}
