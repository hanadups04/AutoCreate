/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0d12',
        surface: '#12151c',
        panel: '#181c25',
        line: '#262b36',
        muted: '#8b93a5',
        text: '#e6e9ef',
        accent: { DEFAULT: '#4f8cff', soft: '#1e2a44' },
        ok: '#34d399',
        bad: '#f87171',
        warn: '#fbbf24'
      },
      fontFamily: { sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
}
