import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';

import {
  VitralButton,
  VitralIcon,
  type VitralButtonSize,
  type VitralButtonVariant,
  type VitralIconName,
} from '@vitral/patterns/foundation';
import { VitralI18nService, type VitralTranslationKey } from '@vitral/patterns/i18n';

@Component({
  selector: 'vitral-storybook-button',
  imports: [VitralButton, VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <vitral-button
      [variant]="variant()"
      [size]="size()"
      [disabled]="disabled()"
      [loading]="loading()"
      (click)="handleClick()"
    >
      @if (icon(); as iconName) {
        @if (iconOnly()) {
          <vitral-icon [name]="iconName" [label]="label()" />
        } @else {
          <vitral-icon [name]="iconName" size="sm" />
        }
      }
      @if (!iconOnly()) {
        {{ label() }}
      }
    </vitral-button>
    @if (showResult()) {
      <p
        data-testid="click-result"
        class="mt-3 text-sm text-foreground"
        aria-live="polite"
      >
        {{ clickCount() }}
      </p>
    }
  `,
})
class ButtonStoryHost {
  readonly variant = input<VitralButtonVariant>('default');
  readonly size = input<VitralButtonSize>('default');
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly icon = input<VitralIconName | null>(null);
  readonly iconOnly = input(false);
  readonly showResult = input(false);
  readonly labelKey = input<VitralTranslationKey>('vitral.common.close');
  readonly onAction = input<() => void>(() => undefined);

  protected readonly i18n = inject(VitralI18nService);
  protected readonly clickCount = signal(0);

  protected label(): string {
    return this.i18n.t(this.labelKey());
  }

  protected handleClick(): void {
    this.clickCount.update((count) => count + 1);
    this.onAction()();
  }
}

const meta: Meta<ButtonStoryHost> = {
  title: 'Platform/Foundation/Button',
  component: ButtonStoryHost,
  tags: ['autodocs'],
  args: {
    variant: 'default',
    size: 'default',
    disabled: false,
    loading: false,
    icon: null,
    iconOnly: false,
    showResult: false,
    labelKey: 'vitral.common.close',
    onAction: () => undefined,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'],
    },
    size: {
      control: 'select',
      options: ['sm', 'default', 'lg', 'icon'],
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
    icon: {
      control: 'select',
      options: [null, 'check', 'plus', 'search', 'trash', 'upload', 'x'],
    },
    showResult: {
      control: false,
    },
    onAction: {
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<ButtonStoryHost>;

export const Default: Story = {};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    labelKey: 'vitral.common.clear',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    labelKey: 'vitral.common.search',
  },
};

export const Ghost: Story = {
  args: {
    variant: 'ghost',
    labelKey: 'vitral.common.loading',
  },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    icon: 'trash',
    labelKey: 'vitral.common.clear',
  },
};

export const Link: Story = {
  args: {
    variant: 'link',
    labelKey: 'vitral.common.noResults',
  },
};

export const Small: Story = {
  args: {
    size: 'sm',
    icon: 'check',
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    icon: 'plus',
    labelKey: 'vitral.common.search',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    icon: 'trash',
  },
};

export const Loading: Story = {
  args: {
    loading: true,
    labelKey: 'vitral.common.loading',
  },
};

export const WithDecorativeIcon: Story = {
  args: {
    icon: 'upload',
    labelKey: 'vitral.common.clear',
  },
};

export const IconOnly: Story = {
  args: {
    size: 'icon',
    icon: 'search',
    iconOnly: true,
    labelKey: 'vitral.common.search',
  },
};

export const Interactive: Story = {
  args: {
    labelKey: 'vitral.common.clear',
    showResult: true,
    onAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    const result = canvas.getByTestId('click-result');

    expect(result.textContent?.trim()).toBe('0');
    await userEvent.click(button);
    expect(result.textContent?.trim()).toBe('1');
    expect(args['onAction']).toHaveBeenCalledTimes(1);
  },
};
