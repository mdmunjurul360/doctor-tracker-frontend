import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { colors: { brand: { 50: '#effaf7', 100: '#d7f2e7', 500: '#0e9f7a', 600: '#0b8566', 700: '#096b54' } } } },
  plugins: [],
} satisfies Config;
