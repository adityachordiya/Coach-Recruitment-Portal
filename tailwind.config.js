/** @type {import('tailwindcss').Config} */
// Ascend palette, matched to ascendspeech.org: brand red #BC1E2D for action,
// graphite ink for text, a plain light gray page. Fonts are the main site's
// own (Cormorant Garamond headings, DM Sans body), self-hosted in /fonts.
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: '#BC1E2D',
          dark: '#961824',
          light: '#D42A3A',
          50: '#FDF3F4',
          100: '#FBE4E6',
          200: '#F4C3C8',
        },
        ink: {
          DEFAULT: '#15171B',
          soft: '#2A2D34',
          muted: '#5B606B',
        },
        navy: {
          DEFAULT: '#1F3A5F',
          light: '#2E5486',
          50: '#F0F4F9',
          100: '#DEE6F0',
        },
        paper: '#F4F4F4',
        gold: {
          DEFAULT: '#B8892B',
          dark: '#946C1C',
          light: '#D4A63F',
          50: '#FBF7EE',
          100: '#F4EAD2',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      // DM Sans ships 400-600 here (as on the main site), so "bold" is 600
      // rather than a browser-faked 700.
      fontWeight: {
        bold: '600',
        extrabold: '600',
        black: '600',
      },
      boxShadow: {
        card: '0 1px 2px rgba(21,23,27,0.05)',
        lift: '0 8px 24px -8px rgba(21,23,27,0.18), 0 2px 6px -2px rgba(21,23,27,0.08)',
      },
    },
  },
  plugins: [],
};
