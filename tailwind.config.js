/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './projects/showcase/src/**/*.{html,ts}',
    './projects/patterns/src/**/*.{html,ts}',
    './libs/fixtures/src/**/*.{html,ts}',
    './.storybook/**/*.{html,ts}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
