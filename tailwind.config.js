/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0e0e10', 900: '#0e0e10', 800: '#17171a', 700: '#232327', 600: '#3a3a40' },
        graphite: '#4a4a52',
        mist: '#f5f5f3',
        line: '#e7e6e2',
        gold: { DEFAULT: '#b8965a', light: '#d9c39a', dark: '#8f7240', soft: '#f6f0e4' },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        brand: ['Righteous', '"Arial Black"', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,16,20,.04), 0 8px 24px -12px rgba(16,16,20,.12)',
        lift: '0 20px 40px -20px rgba(16,16,20,.35)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'none' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideIn: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'none' } },
        scaleIn: { '0%': { opacity: 0, transform: 'scale(.97)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: {
        fadeUp: 'fadeUp .45s ease-out both',
        fadeIn: 'fadeIn .25s ease-out both',
        slideIn: 'slideIn .3s cubic-bezier(.2,.8,.2,1) both',
        scaleIn: 'scaleIn .2s ease-out both',
      },
    },
  },
  plugins: [],
};
