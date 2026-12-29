// Rebuild: npx tailwindcss@3.4.17 -c tailwind.docs.config.js -i css/tw.src.css -o css/docs-tailwind.css --minify
const base = {
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        background: '#0b0b12',
        surface: '#10101a',
        text: '#eef0f6',
        accent: '#a78bfa',
        'accent-light': '#c7b8ff',
        secondary: '#7ec8ff',
        muted: '#a7adba',
        dim: '#7b8290',
        primary: '#a78bfa',
        'primary-foreground': '#ffffff',
        foreground: '#eef0f6',
        'card': '#12121c',
        'card-foreground': '#f2f3f9',
        'muted-foreground': '#a7adba',
        'border': '#5a6170',
        ring: '#a78bfa',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
    }
  }
};
module.exports = { ...base, content: ['./docs.html','./scripts/docs-template.html','./scripts/build-doc.mjs','./js/docs.js'] };
