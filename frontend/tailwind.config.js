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
        sans: ['Inter', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        secondary: ['Inter', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        inter: ['Inter', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        primary: ['"Bricolage Grotesque Brand"', '"Bricolage Grotesque"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque Brand"', '"Bricolage Grotesque"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        heading: ['"Bricolage Grotesque Brand"', '"Bricolage Grotesque"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        brand: ['"Bricolage Grotesque Brand"', '"Bricolage Grotesque"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'hero': ['3.5rem', { lineHeight: '1.15', letterSpacing: '0.005em', fontWeight: '800' }], // 56px
        'h1': ['2.5rem', { lineHeight: '1.15', letterSpacing: '0.005em', fontWeight: '800' }],     // 40px
        'h2': ['2rem', { lineHeight: '1.15', letterSpacing: '0.005em', fontWeight: '800' }],     // 32px
        'h3': ['1.5rem', { lineHeight: '1.2', letterSpacing: '0.01em', fontWeight: '800' }],      // 24px
        'product-title': ['1.25rem', { lineHeight: '1.25', letterSpacing: '0.005em', fontWeight: '800' }], // 20px
        'card-heading': ['1.125rem', { lineHeight: '1.25', letterSpacing: '0.01em', fontWeight: '700' }],  // 18px
        'nav': ['0.9375rem', { lineHeight: '1.5', letterSpacing: '0.01em', fontWeight: '600' }],         // 15px
        'body': ['1rem', { lineHeight: '1.6', letterSpacing: '0.005em', fontWeight: '400' }],             // 16px
        'small-desc': ['0.875rem', { lineHeight: '1.55', letterSpacing: '0.005em', fontWeight: '400' }],    // 14px
        'btn': ['0.9375rem', { lineHeight: '1.5', letterSpacing: '0.02em', fontWeight: '600' }],           // 15px
        'price': ['1.25rem', { lineHeight: '1.2', letterSpacing: '0.005em', fontWeight: '700' }],         // 20px
        'label': ['0.875rem', { lineHeight: '1.4', letterSpacing: '0.005em', fontWeight: '500' }],        // 14px
        'badge': ['0.75rem', { lineHeight: '1.2', letterSpacing: '0.02em', fontWeight: '700' }],          // 12px
      },
      letterSpacing: {
        tighter: '0',
        tight: '0.005em',
        normal: '0.005em',
        wide: '0.01em',
        wider: '0.02em',
        widest: '0.05em',
        heading: '0.005em',
        subheading: '0.01em',
        nav: '0.01em',
        btn: '0.02em',
        badge: '0.02em',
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
