import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';

import {
  VitralIcon,
  type VitralIconName,
  type VitralIconSize,
} from '@vitral/patterns/foundation';
import {
  VITRAL_DEFAULT_DICTIONARIES,
  VitralI18nService,
  type VitralTranslationKey,
} from '@vitral/patterns/i18n';

@Component({
  selector: 'vitral-storybook-icon',
  imports: [VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="inline-flex items-center gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground"
    >
      <vitral-icon
        [name]="name()"
        [size]="size()"
        [label]="labeled() ? label() : undefined"
      />
      @if (!labeled()) {
        <span class="text-sm">{{ label() }}</span>
      }
    </div>
  `,
})
class IconStoryHost {
  readonly name = input<VitralIconName>('search');
  readonly size = input<VitralIconSize>('md');
  readonly labeled = input(false);
  readonly labelKey = input<VitralTranslationKey>('vitral.common.search');

  protected readonly i18n = inject(VitralI18nService);

  protected label(): string {
    return this.i18n.t(this.labelKey());
  }
}

const meta: Meta<IconStoryHost> = {
  title: 'Platform/Foundation/Icon',
  component: IconStoryHost,
  tags: ['autodocs'],
  args: {
    name: 'search',
    size: 'md',
    labeled: false,
    labelKey: 'vitral.common.search',
  },
  argTypes: {
    name: {
      control: 'select',
      options: [
        'check',
        'chevronDown',
        'chevronLeft',
        'chevronRight',
        'chevronUp',
        'chevronsUpDown',
        'circleX',
        'file',
        'filter',
        'loader',
        'moon',
        'plus',
        'search',
        'sun',
        'trash',
        'upload',
        'x',
      ],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    labelKey: {
      control: 'select',
      options: [
        'vitral.common.loading',
        'vitral.common.clear',
        'vitral.common.close',
        'vitral.common.search',
        'vitral.common.noResults',
      ],
    },
  },
};

export default meta;
type Story = StoryObj<IconStoryHost>;

export const Decorative: Story = {
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('vitral-icon');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.getAttribute('role')).toBeNull();
  },
};

export const Labeled: Story = {
  args: {
    labeled: true,
  },
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('vitral-icon');
    expect(icon?.getAttribute('aria-hidden')).toBeNull();
    expect(icon?.getAttribute('role')).toBe('img');
    expect([
      VITRAL_DEFAULT_DICTIONARIES.es['vitral.common.search'],
      VITRAL_DEFAULT_DICTIONARIES.en['vitral.common.search'],
    ]).toContain(icon?.getAttribute('aria-label'));
  },
};

export const Small: Story = {
  args: {
    size: 'sm',
    labeled: true,
  },
};

export const Medium: Story = {
  args: {
    size: 'md',
    labeled: true,
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    labeled: true,
    name: 'circleX',
    labelKey: 'vitral.common.noResults',
  },
};
