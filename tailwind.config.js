/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        'paper': '#FAF3E0',
        'paper-sec': '#EBDCBF',
        'ink': '#111111',
        'crimson': '#E53A27',
        'cobalt': '#009BB0',
        'sky-cyan': '#00B4E6',
        'hot-pink': '#FF4D97',
        'yellow-accent': '#F5B800',
        'surface': '#FAF3E0',
        'surface-container-low': '#EBDCBF',
        'surface-container-lowest': '#FFFFFF',
        'on-surface': '#111111',
        'on-surface-variant': '#4A4A4A',
        'primary': '#E53A27',
        'on-primary': '#FFFFFF',
        'secondary': '#00B4E6',
        'on-secondary': '#FFFFFF',
        'tertiary-fixed': '#FF4D97',
        'on-tertiary-fixed': '#FFFFFF',
        'background': '#FAF3E0',
        'outline': '#111111'
      },
      fontFamily: {
        'display': ['Playfair Display', 'serif'],
        'serif': ['Playfair Display', 'serif'],
        'sans': ['Space Grotesk', 'sans-serif'],
        'mono': ['Space Grotesk', 'monospace']
      },
      boxShadow: {
        'zine': '4px 4px 0px #111111',
        'zine-sm': '2px 2px 0px #111111',
        'zine-lg': '6px 6px 0px #111111',
        'zine-xl': '8px 8px 0px #111111',
        'zine-crimson': '4px 4px 0px #E53A27',
        'zine-cobalt': '4px 4px 0px #009BB0',
        'zine-cyan': '4px 4px 0px #00B4E6',
        'zine-pink': '4px 4px 0px #FF4D97'
      }
    }
  },
  plugins: []
};
