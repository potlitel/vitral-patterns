import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';

import {
  VITRAL_DEFAULT_DICTIONARIES,
  VitralI18nService,
  type VitralLocale,
} from '@vitral/patterns/i18n';

@Component({
  selector: 'vitral-storybook-locale-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p
      data-testid="locale-text"
      class="rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground"
    >
      {{ i18n.t('vitral.common.search') }}
    </p>
  `,
})
class LocaleContentStory {
  protected readonly i18n = inject(VitralI18nService);
}

const meta: Meta<LocaleContentStory> = {
  title: 'Platform/Lab/Locale',
  component: LocaleContentStory,
};

export default meta;
type Story = StoryObj<LocaleContentStory>;

function expectedSearchText(locale: VitralLocale): string {
  return VITRAL_DEFAULT_DICTIONARIES[locale]['vitral.common.search'];
}

function createLocalePlay(locale: VitralLocale) {
  return async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const text = canvasElement.querySelector<HTMLElement>('[data-testid="locale-text"]');
    expect(text?.textContent?.trim()).toBe(expectedSearchText(locale));
    expect(document.documentElement.lang).toBe(locale);
  };
}

export const SpanishLocale: Story = {
  globals: {
    locale: 'es',
  },
  play: createLocalePlay('es'),
};

export const EnglishLocale: Story = {
  globals: {
    locale: 'en',
  },
  play: createLocalePlay('en'),
};
