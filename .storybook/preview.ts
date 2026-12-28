import type { Preview } from '@storybook/angular';
import { applicationConfig, componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { withThemeByClassName } from '@storybook/addon-themes';

import { provideVitralI18n, type VitralLocale } from '@vitral/patterns/i18n';

import { StorybookLocaleSync } from './locale-sync.component';

function resolveLocale(value: unknown): VitralLocale {
  return value === 'en' ? 'en' : 'es';
}

const preview: Preview = {
  globalTypes: {
    locale: {
      description: 'Idioma activo de los textos de Vitral',
      toolbar: {
        title: 'Locale',
        icon: 'globe',
        items: [
          { value: 'es', title: 'Español', right: 'ES' },
          { value: 'en', title: 'English', right: 'EN' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'Tema visual de los tokens de foundation',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Claro', right: 'LIGHT' },
          { value: 'dark', title: 'Oscuro', right: 'DARK' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    locale: 'es',
    theme: 'light',
  },
  decorators: [
    withThemeByClassName({
      themes: {
        light: '',
        dark: 'dark',
      },
      defaultTheme: 'light',
    }),
    applicationConfig({
      providers: [provideVitralI18n()],
    }),
    moduleMetadata({
      imports: [StorybookLocaleSync],
    }),
    componentWrapperDecorator(StorybookLocaleSync, ({ globals }) => ({
      locale: resolveLocale(globals['locale']),
    })),
  ],
  parameters: {
    a11y: {
      test: 'error',
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
