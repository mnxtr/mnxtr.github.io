// Shared palette variables contain full colors, so mix in transparency for
// Tailwind's slash modifiers and separate bg/text-opacity utilities.
const paletteColor = (name) => ({ opacityValue }) =>
  opacityValue === undefined || opacityValue === '1'
    ? `var(--${name})`
    : `color-mix(in srgb, var(--${name}) calc(${opacityValue} * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./*.html",
    "./blog/**/*.html",
    "./website/**/*.{html,js}",
    "./js/**/*.js",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: paletteColor('primary'),
        'primary-light': paletteColor('primary-light'),
        'primary-dark': paletteColor('primary-dark'),
        secondary: paletteColor('secondary'),
        'secondary-light': paletteColor('secondary-light'),
        accent: paletteColor('accent'),
        'accent-light': paletteColor('accent-light'),
        darkBg: paletteColor('dark-bg'),
        darkSurface: paletteColor('dark-surface'),
        darkText: paletteColor('dark-text'),
        darkMuted: paletteColor('dark-text-muted'),
        lightBg: '#F5F2EC',
        lightText: '#28251F',
        // Existing decorative utilities follow the palette without changing markup.
        // Green/red feedback and security severity colors retain their meaning.
        indigo: { 400: paletteColor('primary'), 500: paletteColor('primary-dark') },
        violet: { 400: paletteColor('accent-light'), 500: paletteColor('accent') },
        purple: { 400: paletteColor('accent-light'), 500: paletteColor('accent') },
        blue: { 400: paletteColor('secondary-light'), 500: paletteColor('secondary') },
        cyan: { 400: paletteColor('secondary-light'), 500: paletteColor('secondary') },
        pink: { 400: paletteColor('primary-light'), 500: paletteColor('primary') },
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        float: 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}