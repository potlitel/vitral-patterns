import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { VitralIcon } from '@vitral/patterns/foundation';
import { VitralI18nService } from '@vitral/patterns/i18n';

export type VitralMultiSelectValue = string | number;
export type VitralMultiSelectItem = object;

function readProperty(item: VitralMultiSelectItem, key: string): unknown {
  return (item as Record<string, unknown>)[key];
}

@Component({
  selector: 'vitral-multi-select',
  imports: [VitralIcon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VitralMultiSelect),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '(document:click)': 'onDocumentClick($event)',
    '(focusout)': 'onHostFocusOut($event)',
  },
  template: `
    <div class="relative w-full">
      <button
        #triggerButton
        type="button"
        class="flex w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-left text-sm text-foreground hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50"
        [class.border-primary]="isOpen()"
        aria-haspopup="listbox"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-controls]="listboxId"
        [attr.aria-label]="resolvedAriaLabel()"
        [disabled]="isDisabled()"
        (click)="toggleDropdown()"
        (keydown)="onTriggerKeydown($event)"
      >
        <span class="truncate">{{ triggerText() }}</span>
        <vitral-icon [name]="isOpen() ? 'chevronUp' : 'chevronDown'" size="sm" />
      </button>

      @if (isOpen()) {
        <div
          class="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-lg"
        >
          <div class="sticky top-0 z-10 border-b border-border bg-popover p-2">
            <input
              #searchInput
              type="search"
              class="w-full rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              [value]="searchTerm()"
              [placeholder]="searchLabel()"
              [attr.aria-label]="searchLabel()"
              [attr.aria-controls]="listboxId"
              [attr.aria-activedescendant]="activeOptionId()"
              (input)="onSearchInput($event)"
              (keydown)="onSearchKeydown($event)"
            />
          </div>

          <ul
            role="listbox"
            class="py-1"
            [attr.id]="listboxId"
            aria-multiselectable="true"
            [attr.aria-label]="listLabel()"
          >
            @for (item of filteredItems(); track optionTrackKey($index, item); let index = $index) {
              <li
                role="option"
                tabindex="-1"
                class="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                [class.bg-accent]="isActive(index) || isSelected(item)"
                [class.text-accent-foreground]="isActive(index) || isSelected(item)"
                [attr.id]="optionId(index)"
                [attr.aria-selected]="isSelected(item)"
                (click)="toggleItem(item)"
                (keydown.enter)="toggleItem(item)"
              >
                <span class="flex-1 truncate">{{ labelFor(item) }}</span>
                @if (isSelected(item)) {
                  <vitral-icon name="check" size="sm" class="text-primary" />
                }
              </li>
            }
          </ul>

          @if (filteredItems().length === 0) {
            <p class="px-3 py-4 text-center text-sm text-muted-foreground">{{ noItemsText() }}</p>
          }
        </div>
      }

      @if (selectedItems().length > 0) {
        <div class="mt-2 flex flex-wrap gap-1">
          @for (item of selectedItems(); track optionTrackKey($index, item)) {
            <span
              class="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground"
            >
              {{ labelFor(item) }}
              <button
                type="button"
                class="rounded-full p-0.5 transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50"
                [attr.aria-label]="removeLabel(item)"
                [disabled]="isDisabled()"
                (click)="removeItem(item)"
              >
                <vitral-icon name="x" size="sm" />
              </button>
            </span>
          }
        </div>
      }
    </div>
  `,
})
export class VitralMultiSelect implements ControlValueAccessor {
  private static nextInstanceId = 0;

  private readonly i18n = inject(VitralI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly instanceId = VitralMultiSelect.nextInstanceId++;
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly triggerButton = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');

  protected readonly baseId = `vitral-multi-select-${this.instanceId}`;
  protected readonly listboxId = `${this.baseId}-listbox`;

  readonly items = input.required<readonly VitralMultiSelectItem[]>();
  readonly bindLabel = input<string>('name');
  readonly bindValue = input<string>('id');
  readonly placeholder = input<string>();
  readonly ariaLabel = input<string>();
  readonly selectionChange = output<VitralMultiSelectValue[]>();

  protected readonly isOpen = signal(false);
  protected readonly searchTerm = signal('');
  protected readonly selectedValues = signal<VitralMultiSelectValue[]>([]);
  protected readonly activeIndex = signal(-1);
  protected readonly isDisabled = signal(false);

  private onChange: (value: VitralMultiSelectValue[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly filteredItems = computed(() => {
    const term = this.searchTerm().toLowerCase();

    return this.items().filter((item) => this.labelFor(item).toLowerCase().includes(term));
  });

  protected readonly selectedItems = computed(() => {
    const selected = this.selectedValues();

    return this.items().filter((item) => {
      const value = this.valueFor(item);
      return value !== null && selected.includes(value);
    });
  });

  protected readonly placeholderText = computed(() => {
    const custom = this.placeholder();

    if (custom !== undefined && custom.trim().length > 0) {
      return custom;
    }

    return this.i18n.t('vitral.multiSelect.placeholder');
  });

  protected readonly triggerText = computed(() => {
    const count = this.selectedValues().length;

    if (count === 0) {
      return this.placeholderText();
    }

    return this.i18n.t('vitral.multiSelect.selectedCount', { count });
  });

  protected readonly searchLabel = computed(() => this.i18n.t('vitral.common.search'));
  protected readonly listLabel = computed(() => this.i18n.t('vitral.multiSelect.listLabel'));
  protected readonly noItemsText = computed(() => this.i18n.t('vitral.multiSelect.noItems'));
  protected readonly resolvedAriaLabel = computed(() => {
    const label = this.ariaLabel()?.trim();

    if (!label) {
      return null;
    }

    return `${label} ${this.triggerText()}`;
  });

  protected readonly activeOptionId = computed(() => {
    const index = this.activeIndex();
    const items = this.filteredItems();

    if (index < 0 || index >= items.length) {
      return null;
    }

    return this.optionId(index);
  });

  writeValue(value: readonly VitralMultiSelectValue[] | null | undefined): void {
    this.selectedValues.set(this.normalizeValues(value));
  }

  registerOnChange(fn: (value: VitralMultiSelectValue[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);

    if (isDisabled && this.isOpen()) {
      this.resetPanel();
    }
  }

  protected labelFor(item: VitralMultiSelectItem): string {
    const raw = readProperty(item, this.bindLabel());

    if (raw === null || raw === undefined) {
      return '';
    }

    return String(raw);
  }

  protected isSelected(item: VitralMultiSelectItem): boolean {
    const value = this.valueFor(item);
    return value !== null && this.selectedValues().includes(value);
  }

  protected isActive(index: number): boolean {
    return this.isOpen() && this.activeIndex() === index;
  }

  protected optionId(index: number): string {
    return `${this.baseId}-option-${index}`;
  }

  protected optionTrackKey(index: number, item: VitralMultiSelectItem): string | number {
    const value = this.valueFor(item);
    return value ?? `index-${index}`;
  }

  protected removeLabel(item: VitralMultiSelectItem): string {
    return this.i18n.t('vitral.multiSelect.removeItem', { label: this.labelFor(item) });
  }

  protected toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.isOpen()) {
      this.closePanel();
      return;
    }

    this.openPanel();
  }

  protected toggleItem(item: VitralMultiSelectItem): void {
    if (this.isDisabled()) {
      return;
    }

    const value = this.valueFor(item);

    if (value === null) {
      return;
    }

    const current = this.selectedValues();
    const next = current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];

    this.selectedValues.set(next);
    this.onChange(next);
    this.selectionChange.emit(next);
  }

  protected removeItem(item: VitralMultiSelectItem): void {
    this.toggleItem(item);
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    switch (event.key) {
      case 'Enter':
      case ' ':
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (this.isOpen()) {
          this.focusSearch();
        } else {
          this.openPanel();
        }
        break;
      case 'Escape':
        if (this.isOpen()) {
          event.preventDefault();
          this.closePanel(true);
        }
        break;
      default:
        break;
    }
  }

  protected onSearchInput(event: Event): void {
    if (this.isDisabled()) {
      return;
    }

    const input = event.target as HTMLInputElement | null;

    if (!input) {
      return;
    }

    this.searchTerm.set(input.value);
    this.activeIndex.set(this.filteredItems().length > 0 ? 0 : -1);
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.toggleActiveOption();
        break;
      case 'Escape':
        event.preventDefault();
        this.closePanel(true);
        break;
      default:
        break;
    }
  }

  protected onDocumentClick(event: Event): void {
    if (!this.isOpen()) {
      return;
    }

    const target = event.target;

    if (target instanceof Node && this.host.nativeElement.contains(target)) {
      return;
    }

    this.closePanel();
  }

  protected onHostFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;

    if (next instanceof Node && this.host.nativeElement.contains(next)) {
      return;
    }

    if (this.isOpen()) {
      this.closePanel();
      return;
    }

    this.onTouched();
  }

  private valueFor(item: VitralMultiSelectItem): VitralMultiSelectValue | null {
    const raw = readProperty(item, this.bindValue());
    return typeof raw === 'string' || typeof raw === 'number' ? raw : null;
  }

  private normalizeValues(
    value: readonly VitralMultiSelectValue[] | null | undefined,
  ): VitralMultiSelectValue[] {
    if (value === null || value === undefined) {
      return [];
    }

    const seen = new Set<VitralMultiSelectValue>();
    const normalized: VitralMultiSelectValue[] = [];

    for (const entry of value) {
      if (
        (typeof entry === 'string' || typeof entry === 'number') &&
        !seen.has(entry)
      ) {
        seen.add(entry);
        normalized.push(entry);
      }
    }

    return normalized;
  }

  private openPanel(): void {
    if (this.isDisabled() || this.isOpen()) {
      return;
    }

    this.searchTerm.set('');
    this.activeIndex.set(-1);
    this.isOpen.set(true);

    afterNextRender(
      () => {
        if (this.isOpen()) {
          this.searchInput()?.nativeElement.focus();
        }
      },
      { injector: this.injector },
    );
  }

  private focusSearch(): void {
    if (this.isOpen()) {
      this.searchInput()?.nativeElement.focus();
    }
  }

  private closePanel(returnFocus = false): void {
    if (!this.isOpen()) {
      return;
    }

    this.resetPanel();

    if (returnFocus) {
      this.triggerButton()?.nativeElement.focus();
    }

    this.onTouched();
  }

  private resetPanel(): void {
    this.isOpen.set(false);
    this.searchTerm.set('');
    this.activeIndex.set(-1);
  }

  private moveActive(step: 1 | -1): void {
    const length = this.filteredItems().length;

    if (length === 0) {
      this.activeIndex.set(-1);
      return;
    }

    const current = this.activeIndex();

    if (current < 0) {
      this.activeIndex.set(step === 1 ? 0 : length - 1);
      return;
    }

    this.activeIndex.set(Math.min(length - 1, Math.max(0, current + step)));
  }

  private toggleActiveOption(): void {
    const items = this.filteredItems();
    const index = this.activeIndex();

    if (index < 0 || index >= items.length) {
      return;
    }

    this.toggleItem(items[index]);
  }
}
