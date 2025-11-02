/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff5e6',
          100: '#ffe6cc',
          200: '#ffcc99',
          300: '#ffb366',
          400: '#ff9933',
          500: '#F48011',
          600: '#cc6600',
          700: '#994d00',
          800: '#663300',
          900: '#331a00',
        },
        secondary: {
          50: '#1a1a1a',
          100: '#0d0d0d',
          200: '#000000',
          300: '#0a0a0a',
          400: '#141414',
          500: '#1f1f1f',
          600: '#2a2a2a',
          700: '#333333',
          800: '#404040',
          900: '#4d4d4d',
        },
        border: '#333333',
        input: '#2a2a2a',
        ring: '#F48011',
        background: '#000000',
        foreground: '#ffffff',
        card: {
          DEFAULT: '#0d0d0d',
          foreground: '#ffffff',
        },
        muted: {
          DEFAULT: '#1a1a1a',
          foreground: '#a1a1aa',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
