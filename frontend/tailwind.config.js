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
        lab: {
          bg: '#211511',             // Main background
          card: '#34231F',           // Card background
          surface: '#40302A',        // Secondary surface
          elevated: '#4D3A33',       // Elevated hover surface
          gold: {
            DEFAULT: '#D6B477',      // Primary accent (Champagne Gold)
            hover: '#E5C68D',
            light: '#F5EBDD',
            dark: '#B89456',
            muted: 'rgba(214, 180, 119, 0.15)',
          },
          burgundy: {
            DEFAULT: '#713B48',      // Secondary accent (Muted Burgundy)
            hover: '#8C4B5A',
            light: '#C97A8B',
            dark: '#522934',
            muted: 'rgba(113, 59, 72, 0.25)',
          },
          text: {
            primary: '#F5EBDD',      // Primary text
            secondary: '#C6B8AA',    // Secondary text
            muted: '#968779',        // Muted bronze text
          },
          border: {
            DEFAULT: '#543D34',      // Subtle bronze border
            light: '#6E5146',
            gold: 'rgba(214, 180, 119, 0.22)',
            burgundy: 'rgba(113, 59, 72, 0.35)',
          },
        },
        burgundy: {
          950: '#14060A',
          900: '#1E0A10',
          850: '#260D15',
          800: '#2E0F1A',
          700: '#3F1524',
          600: '#551C31',
          500: '#713B48',
        },
        espresso: {
          950: '#211511',
          900: '#281A15',
          850: '#30201B',
          800: '#34231F',
          700: '#40302A',
          600: '#543D34',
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
          100: '#F5EBDD',
          200: '#EAE1D2',
          300: '#C6B8AA',
          400: '#968779',
        },
        champagne: {
          50: '#FBF8F1',
          100: '#F6EFE0',
          200: '#EBDDC1',
          300: '#DEC9A0',
          400: '#D6B477',
          500: '#C5A880',
        },
        gold: {
          200: '#EFE2C7',
          300: '#E2CE9F',
          400: '#D6B477',
          500: '#C5A880',
          600: '#B08E4F',
          700: '#8F7138',
        },
        wine: {
          900: '#220810',
          800: '#330D18',
          700: '#481322',
          600: '#641B30',
          500: '#713B48',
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
