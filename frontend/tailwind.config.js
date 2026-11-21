/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        harvest: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        earth: {
          50: '#faf8f5',
          100: '#f4ede4',
          200: '#e7d9c8',
          300: '#d5bea5',
          400: '#bfa081',
          500: '#ab8564',
          600: '#946f52',
          700: '#785741',
          800: '#624738',
          900: '#523c31',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Bricolage Grotesque', 'Outfit', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Plus Jakarta Sans', 'sans-serif'],
        heading: ['Bricolage Grotesque', 'Outfit', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 25px -5px rgba(22, 163, 74, 0.3)',
        'glow-harvest': '0 0 25px -5px rgba(245, 158, 11, 0.3)',
      },
      animation: {
        'scan': 'scan 2.5s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(0%)' },
          '50%': { transform: 'translateY(95%)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.9, transform: 'scale(1.02)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
}
