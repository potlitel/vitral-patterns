import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideChevronDown,
  lucideChevronLeft,
  lucideChevronRight,
  lucideChevronUp,
  lucideChevronsUpDown,
  lucideCircleX,
  lucideFile,
  lucideFilter,
  lucideLoader,
  lucideMoon,
  lucidePlus,
  lucideSearch,
  lucideSun,
  lucideTrash,
  lucideUpload,
  lucideX,
} from '@ng-icons/lucide';

export type VitralIconName =
  | 'check'
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronUp'
  | 'chevronsUpDown'
  | 'circleX'
  | 'file'
  | 'filter'
  | 'loader'
  | 'moon'
  | 'plus'
  | 'search'
  | 'sun'
  | 'trash'
  | 'upload'
  | 'x';

/**
 * Registro curado inicial de iconos Lucide disponibles en foundation.
 * Los patterns usan nombres lógicos de Vitral; agregar un icono requiere un cambio explícito aquí.
 */
const VITRAL_ICON_REGISTRY = {
  check: lucideCheck,
  chevronDown: lucideChevronDown,
  chevronLeft: lucideChevronLeft,
  chevronRight: lucideChevronRight,
  chevronUp: lucideChevronUp,
  chevronsUpDown: lucideChevronsUpDown,
  circleX: lucideCircleX,
  file: lucideFile,
  filter: lucideFilter,
  loader: lucideLoader,
  moon: lucideMoon,
  plus: lucidePlus,
  search: lucideSearch,
  sun: lucideSun,
  trash: lucideTrash,
  upload: lucideUpload,
  x: lucideX,
} as const satisfies Record<VitralIconName, string>;

export type VitralIconSize = 'sm' | 'md' | 'lg';

const ICON_SIZE_VALUES: Record<VitralIconSize, string> = {
  sm: '1rem',
  md: '1.25rem',
  lg: '1.5rem',
};

@Component({
  selector: 'vitral-icon',
  imports: [NgIconComponent],
  viewProviders: [provideIcons({ ...VITRAL_ICON_REGISTRY })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-icon [name]="name()" [size]="resolvedSize()" aria-hidden="true" />
  `,
  host: {
    class: 'inline-flex shrink-0 items-center justify-center',
    '[attr.aria-hidden]': 'hasAccessibleLabel() ? null : "true"',
    '[attr.role]': 'hasAccessibleLabel() ? "img" : null',
    '[attr.aria-label]': 'accessibleLabel()',
  },
})
export class VitralIcon {
  readonly name = input.required<VitralIconName>();
  readonly size = input<VitralIconSize>('md');
  readonly label = input<string>();

  protected readonly resolvedSize = computed(() => ICON_SIZE_VALUES[this.size()]);
  protected readonly accessibleLabel = computed(() => this.label()?.trim() || null);
  protected readonly hasAccessibleLabel = computed(() => this.accessibleLabel() !== null);
}
