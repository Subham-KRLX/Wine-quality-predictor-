/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0f0b0c',
        cellar: '#140d0f',
        // Claret reds
        wine: {
          50: '#fdf2f4',
          100: '#f9e1e5',
          200: '#f0c3cb',
          300: '#e7a1ad',
          400: '#d46a7e',
          500: '#b8304b',
          600: '#97203a',
          700: '#74172c',
          800: '#4f0f1e',
          900: '#2e0912',
          950: '#1a0509',
        },
        // Warm parchment neutrals (light to dark)
        charcoal: {
          50: '#faf6ef',
          100: '#f2eadd',
          200: '#e4d8c4',
          300: '#cfc0a7',
          400: '#a99a83',
          500: '#857866',
          600: '#5f554a',
          700: '#3d3731',
          800: '#241e1d',
          900: '#140d0f',
          950: '#0f0b0c',
        },
        // Muted gold accents
        cream: {
          300: '#e6d2ad',
          400: '#c9a66b',
          500: '#b08c52',
          600: '#8f6f3c',
          900: '#3b2c17',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        label: '0.28em',
      },
      animation: {
        marquee: 'marquee 45s linear infinite',
        'scroll-line': 'scrollLine 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        scrollLine: {
          '0%': { transform: 'scaleY(0)', transformOrigin: 'top' },
          '45%': { transform: 'scaleY(1)', transformOrigin: 'top' },
          '55%': { transform: 'scaleY(1)', transformOrigin: 'bottom' },
          '100%': { transform: 'scaleY(0)', transformOrigin: 'bottom' },
        },
      },
    },
  },
  plugins: [],
}
