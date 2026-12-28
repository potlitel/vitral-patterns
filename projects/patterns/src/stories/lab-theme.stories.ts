import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';

import { VitralI18nService } from '@vitral/patterns/i18n';

@Component({
  selector: 'vitral-storybook-theme-surface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      data-testid="theme-surface"
      class="rounded-xl border border-border bg-card p-6 text-card-foreground"
    >
      <p class="text-sm font-medium">{{ i18n.t('vitral.common.search') }}</p>
    </section>
  `,
})
class ThemeSurfaceStory {
  protected readonly i18n = inject(VitralI18nService);
}

const meta: Meta<ThemeSurfaceStory> = {
  title: 'Platform/Lab/Theme',
  component: ThemeSurfaceStory,
};

export default meta;
type Story = StoryObj<ThemeSurfaceStory>;

export const ThemeSmoke: Story = {
  play: async ({ canvasElement }) => {
    const surface = canvasElement.querySelector<HTMLElement>('[data-testid="theme-surface"]');
    expect(surface).not.toBeNull();
    if (!surface) {
      return;
    }

    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');

    root.classList.remove('dark');
    const lightBackground = getComputedStyle(surface).backgroundColor;

    root.classList.add('dark');
    const darkBackground = getComputedStyle(surface).backgroundColor;

    expect(darkBackground).not.toBe(lightBackground);
    root.classList.toggle('dark', hadDark);
  },
};

export const DarkTheme: Story = {
  globals: {
    theme: 'dark',
  },
};
