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
        burgundy: {
          950: '#14060A',
          900: '#1E0A10',
          850: '#260D15',
          800: '#2E0F1A',
          700: '#3F1524',
          600: '#551C31',
          500: '#6F2440',
        },
        espresso: {
          950: '#100B09',
          900: '#19120E',
          850: '#211813',
          800: '#2A1F19',
          700: '#3B2C24',
          600: '#4E3A30',
        },
        charcoal: {
          950: '#0C0C0E',
          900: '#141416',
          800: '#1E1E22',
          700: '#2B2B31',
          600: '#3D3D45',
        },
        ivory: {
          25: '#FDFCF9',
          50: '#FAF7F2',
          100: '#F4EFE6',
          200: '#EAE1D2',
          300: '#DFD2BD',
          400: '#CFBDA2',
        },
        champagne: {
          50: '#FBF8F1',
          100: '#F6EFE0',
          200: '#EBDDC1',
          300: '#DEC9A0',
          400: '#CFB47F',
        },
        gold: {
          200: '#EFE2C7',
          300: '#E2CE9F',
          400: '#D5B978',
          500: '#C5A880',
          600: '#B08E4F',
          700: '#8F7138',
        },
        wine: {
          900: '#220810',
          800: '#330D18',
          700: '#481322',
          600: '#641B30',
          500: '#862541',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Outfit', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        'gold-glow': '0 0 25px -5px rgba(197, 168, 128, 0.25)',
        'burgundy-glow': '0 0 30px -5px rgba(46, 15, 26, 0.4)',
        'luxury': '0 20px 40px -15px rgba(16, 11, 9, 0.5)',
      },
    },
  },
  plugins: [],
}
