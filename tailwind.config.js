/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        keraton: {
          50: '#f1f8f4',
          100: '#dceede',
          200: '#bcdec1',
          300: '#8ec699',
          400: '#5ea76e',
          500: '#3c8a4f',
          600: '#2a6e3c',
          700: '#215731',
          800: '#1c4629',
          900: '#173922',
          950: '#0b2012',
        },
        sogan: {
          50: '#fbf8f3',
          100: '#f5ede0',
          200: '#ead8bc',
          300: '#dcbe8f',
          400: '#cda062',
          500: '#c08742',
          600: '#a76d34',
          700: '#8a542c',
          800: '#714429',
          900: '#5d3924',
        },
        emas: {
          400: '#e2b857',
          500: '#d4a035',
          600: '#b88224',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'kawung-pattern': `url("data:image/svg+xml,%3Csvg width='48' height='48' viewBox='0 0 48 48' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23215731' stroke-width='0.75' stroke-opacity='0.08'%3E%3Ccircle cx='24' cy='24' r='12'/%3E%3Ccircle cx='0' cy='0' r='12'/%3E%3Ccircle cx='48' cy='0' r='12'/%3E%3Ccircle cx='0' cy='48' r='12'/%3E%3Ccircle cx='48' cy='48' r='12'/%3E%3Cpath d='M24 12 C28 18, 28 30, 24 36 C20 30, 20 18, 24 12 Z'/%3E%3Cpath d='M12 24 C18 20, 30 20, 36 24 C30 28, 18 28, 12 24 Z'/%3E%3C/g%3E%3C/svg%3E")`,
      }
    },
  },
  plugins: [],
};
