/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'selector',
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--vitral-background) / <alpha-value>)',
        foreground: 'hsl(var(--vitral-foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'hsl(var(--vitral-card) / <alpha-value>)',
          foreground: 'hsl(var(--vitral-card-foreground) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'hsl(var(--vitral-popover) / <alpha-value>)',
          foreground: 'hsl(var(--vitral-popover-foreground) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'hsl(var(--vitral-primary) / <alpha-value>)',
          foreground: 'hsl(var(--vitral-primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'hsl(var(--vitral-secondary) / <alpha-value>)',
          foreground: 'hsl(var(--vitral-secondary-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'hsl(var(--vitral-muted) / <alpha-value>)',
          foreground: 'hsl(var(--vitral-muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'hsl(var(--vitral-accent) / <alpha-value>)',
          foreground: 'hsl(var(--vitral-accent-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'hsl(var(--vitral-destructive) / <alpha-value>)',
          foreground: 'hsl(var(--vitral-destructive-foreground) / <alpha-value>)',
        },
        border: 'hsl(var(--vitral-border) / <alpha-value>)',
        input: 'hsl(var(--vitral-input) / <alpha-value>)',
        ring: 'hsl(var(--vitral-ring) / <alpha-value>)',
      },
      borderRadius: {
        lg: 'var(--vitral-radius)',
        md: 'calc(var(--vitral-radius) - 2px)',
        sm: 'calc(var(--vitral-radius) - 4px)',
      },
      fontFamily: {
        sans: ['var(--vitral-font-sans)'],
      },
    },
  },
};
