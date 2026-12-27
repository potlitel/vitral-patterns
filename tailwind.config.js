const preset = require('./projects/patterns/tailwind.preset.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  content: [
    './projects/showcase/src/**/*.{html,ts}',
    './projects/patterns/src/**/*.{html,ts}',
    './projects/patterns/foundation/src/**/*.{html,ts}',
    './libs/fixtures/src/**/*.{html,ts}',
    './.storybook/**/*.{html,ts}',
  ],
};
