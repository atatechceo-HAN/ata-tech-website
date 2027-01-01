/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./*.js",
    "./products/*.html"
  ],
  theme: {
    extend: {
      colors: {
        // B2B Standard Saju 60:30:10 Palette Tokens
        primary: '#0F172A',     // Deep Navy (水 - 30%)
        secondary: '#F8FAFC',   // Cool Light Gray (金 - 60%)
        accent: '#9F1239',      // Deep Burgundy (火 - 10% CTA)
        gold: '#D97706',        // Amber Gold (火 - 10% Point)
        corporate: '#1E3A8A',   // Midnight Blue (水 - 30%)

        // Main Brand Scale (水: Deep Navy / Midnight Blue)
        blue: {
          50: '#EFF4FF',
          100: '#DBE6FE',
          200: '#BFCEF8',
          300: '#93B0F0',
          400: '#5B82DF',
          500: '#2A52BE',
          600: '#1E3A8A',  // Midnight Blue (Brand Main)
          700: '#172E6E',
          800: '#132454',
          900: '#0F172A',  // Deep Navy
          950: '#090F1E',
        },
        // Secondary Technical Accent (水/金)
        cyan: {
          50: '#F0F7FF',
          100: '#E0EEFE',
          200: '#BDD8FC',
          300: '#8AB8F7',
          400: '#6096E8',
          500: '#2A52BE',
          600: '#1E3A8A',
          700: '#172E6E',
          800: '#132454',
          900: '#0F172A',
        },
        sky: {
          50: '#F8FAFC',
          100: '#EFF4FF',
          200: '#DBE6FE',
          300: '#93B0F0',
          400: '#5B82DF',
          500: '#2A52BE',
          600: '#1E3A8A',
          700: '#172E6E',
          800: '#132454',
          900: '#0F172A',
        },
        // Fire Accent (火: Amber Gold)
        amber: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',  // Amber Gold
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        // Fire CTA (火: Deep Burgundy)
        burgundy: {
          DEFAULT: '#9F1239',
          hover: '#881337',
          light: '#BE123C',
        },
        // Metal Neutral Scale (金: Crisp White / Cool Light Gray / Silver Gray / Slate)
        slate: {
          50: '#F8FAFC',   // Cool Light Gray
          100: '#F1F5F9',
          200: '#E2E8F0',  // Silver Gray
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',  // Slate
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',  // Deep Navy
          950: '#020617',
        }
      }
    },
  },
  plugins: [],
}
