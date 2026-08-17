/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pink-brand': '#E61E4D',
        'coral': '#FF6B9D',
        'navy': '#1A1A2E',
        'dark': '#111111',
        'yellow-accent': '#FFD166',
        'blue-accent': '#7BDFF2',
        'light-bg': '#FFF0F2',
        'body-gray': '#4A5568',
      },
      fontFamily: {
        'poppins': ['Poppins', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'brutal': '8px 8px 0px #111111',
        'brutal-sm': '4px 4px 0px #111111',
        'brutal-lg': '12px 12px 0px #111111',
        'brutal-pink': '8px 8px 0px #E61E4D',
        'brutal-hover': '10px 10px 0px #111111',
        'brutal-active': '2px 2px 0px #111111',
      },
      borderWidth: {
        '3': '3px',
        '4': '4px',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        'bounce-subtle': 'bounceSubtle 2s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}
