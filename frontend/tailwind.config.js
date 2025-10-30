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
          50: '#fef3f2',
          100: '#fde6e4',
          200: '#fbd0cd',
          300: '#f8afa9',
          400: '#f27f75',
          500: '#e85a4d',
          600: '#d43f2f',
          700: '#b23024',
          800: '#942b21',
          900: '#7c2921',
        },
      },
    },
  },
  plugins: [],
}
