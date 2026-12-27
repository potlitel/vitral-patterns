import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { vitralClassNames } from '../class-composition';
import { VitralIcon } from '../icon/vitral-icon';

export type VitralButtonVariant =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'link';

export type VitralButtonSize = 'sm' | 'default' | 'lg' | 'icon';

export type VitralButtonType = 'button' | 'submit' | 'reset';

const BASE_BUTTON_CLASSES =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50';

const VARIANT_CLASSES: Record<VitralButtonVariant, string> = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline:
    'border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
  ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  link: 'text-primary underline-offset-4 hover:underline',
};

const SIZE_CLASSES: Record<VitralButtonSize, string> = {
  sm: 'h-8 px-3 text-xs',
  default: 'h-10 px-4 py-2',
  lg: 'h-11 px-8',
  icon: 'h-10 w-10 p-0',
};

@Component({
  selector: 'vitral-button',
  imports: [VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [type]="type()"
      [class]="buttonClasses()"
      [disabled]="isDisabled()"
      [attr.aria-busy]="loading() ? 'true' : null"
    >
      @if (loading()) {
        <vitral-icon name="loader" size="sm" class="animate-spin" />
      }
      <ng-content />
    </button>
  `,
  host: {
    class: 'inline-flex',
  },
})
export class VitralButton {
  readonly variant = input<VitralButtonVariant>('default');
  readonly size = input<VitralButtonSize>('default');
  readonly type = input<VitralButtonType>('button');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly isDisabled = computed(() => this.disabled() || this.loading());
  protected readonly buttonClasses = computed(() =>
    vitralClassNames(
      BASE_BUTTON_CLASSES,
      VARIANT_CLASSES[this.variant()],
      SIZE_CLASSES[this.size()],
    ),
  );
}
