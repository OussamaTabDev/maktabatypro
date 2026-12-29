// Rebuild: npx tailwindcss@3.4.17 -i css/tw.src.css -o css/tailwind.css --minify
const base = {
  theme: {
    extend: {
      colors: {
        background: '#0b1322',
        surface: '#131e36',
        text: '#ffffff',
        accent: '#ff7a1a',
        'accent-light': '#ffa05c',
        secondary: '#ffb36b',
        muted: '#a1a1aa',
        dim: '#52525b',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
    }
  }
};
module.exports = { ...base, content: ['./*.html','./js/*.js','./demo/**/*.{html,js}','./lang/*.{js,json}','./scripts/docs-template.html'] };
