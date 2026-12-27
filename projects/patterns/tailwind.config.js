const path = require('node:path');

const preset = require('./tailwind.preset.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  content: [
    path.join(__dirname, 'src/**/*.{html,ts}'),
    path.join(__dirname, 'foundation/src/**/*.{html,ts}'),
    path.join(__dirname, 'i18n/src/**/*.{html,ts}'),
    path.join(__dirname, 'ngx-translate/src/**/*.{html,ts}'),
  ],
};
