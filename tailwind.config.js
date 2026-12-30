/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background-color)',
        foreground: 'var(--text-color)',
        primary: 'var(--primary-color)',
        secondary: 'var(--secondary-color)',
        accent: 'var(--accent-color)',
        ink: {
          950: '#05060c',
          900: '#090b16',
          850: '#0d1020',
          800: '#121629',
          700: '#1b2038',
          600: '#272e4d',
          500: '#3a4266',
        },
        gold: {
          DEFAULT: '#ffc53d',
          300: '#ffd978',
          400: '#ffcd55',
          500: '#ffc53d',
          600: '#f0a91a',
        },
        crimson: {
          DEFAULT: '#ff3d55',
          400: '#ff5c70',
          500: '#ff3d55',
          600: '#e02440',
        },
        vanguard: '#4ea8ff',
        duelist: '#ff5a6e',
        strategist: '#3ddc97',
      },
      fontFamily: {
        display: ['var(--font-display)', 'var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
      },
      keyframes: {
        'pointer-pulse': {
          '0%, 100%': { opacity: '0.9' },
          '50%': { opacity: '0.45' },
        },
        shine: {
          '0%': { transform: 'translateX(-120%) skewX(-20deg)' },
          '100%': { transform: 'translateX(220%) skewX(-20deg)' },
        },
      },
      animation: {
        'pointer-pulse': 'pointer-pulse 1.6s ease-in-out infinite',
        shine: 'shine 2.8s ease-in-out infinite',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
