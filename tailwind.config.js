/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        // YYJCPL brand orange (same as the mobile admin app)
        brand: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
        },
        accent: { orange: '#FF8A00', coral: '#FF5B24' },
        // Sidebar navy
        navy: { 700: '#16233B', 800: '#101A30', 900: '#0B1224', 950: '#0B1224' },
      },
      boxShadow: {
        card: '0 2px 8px -2px rgb(15 23 42 / 0.07), 0 1px 2px rgb(15 23 42 / 0.04)',
        pop: '0 16px 36px -12px rgb(15 23 42 / 0.25), 0 6px 12px -6px rgb(15 23 42 / 0.12)',
      },
    },
  },
  plugins: [],
};
