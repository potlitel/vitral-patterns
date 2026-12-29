import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { MultiSelectScenarioData, VitralScenario } from '@vitral/fixtures';
import { VitralMultiSelect, type VitralMultiSelectValue } from '@vitral/patterns';
import { VitralIcon } from '@vitral/patterns/foundation';

import { ShowcaseContentService } from '../content/showcase-content.service';
import type { PatternPreview, PlaygroundControlValues } from './pattern-doc.model';

interface SelectionEventEntry {
  readonly index: number;
  readonly payload: string;
}

@Component({
  selector: 'app-multi-select-preview',
  imports: [ReactiveFormsModule, VitralMultiSelect, VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex w-full min-w-0 flex-col rounded-xl border border-border bg-card text-card-foreground shadow-sm"
    >
      <header
        class="flex flex-wrap items-start justify-between gap-3 rounded-t-xl border-b border-border bg-muted/40 px-5 py-4"
      >
        <div class="flex min-w-0 items-start gap-3">
          <span
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary"
          >
            <vitral-icon name="filter" />
          </span>
          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <h4 class="break-words text-base font-semibold text-card-foreground">
                {{ content().title }}
              </h4>
              <span
                data-testid="multi-select-scenario"
                class="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
              >
                {{ scenarioTitle() }}
              </span>
            </div>
            <p class="max-w-xl text-sm leading-6 text-muted-foreground">
              {{ content().subtitle }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            data-testid="multi-select-status"
            class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
          >
            <span
              class="h-1.5 w-1.5 rounded-full"
              [class.bg-primary]="!isDisabled()"
              [class.bg-muted-foreground]="isDisabled()"
            ></span>
            {{ statusLabel() }}
          </span>
          <span
            class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground"
          >
            <vitral-icon name="file" size="sm" />
            <span data-testid="multi-select-items">{{ itemsCount() }}</span>
            <span>{{ content().itemsUnit }}</span>
          </span>
        </div>
      </header>

      <div
        class="grid min-w-0 gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]"
      >
        <div class="flex min-w-0 flex-col gap-4">
          @if (isDisabled()) {
            <p
              data-testid="multi-select-disabled-notice"
              class="flex items-start gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm leading-6 text-muted-foreground"
            >
              <vitral-icon name="circleX" size="sm" class="mt-0.5" />
              <span>{{ content().disabledNotice }}</span>
            </p>
          }

          <div class="flex min-w-0 flex-col gap-2">
            <p class="text-sm font-semibold text-foreground">
              {{ content().fieldLabel }}
            </p>
            <p class="text-xs leading-5 text-muted-foreground">
              {{ content().fieldHelper }}
            </p>
            <vitral-multi-select
              [items]="scenario().data.items"
              bindLabel="name"
              bindValue="id"
              [placeholder]="placeholder()"
              [ariaLabel]="content().fieldLabel"
              [formControl]="control"
              (selectionChange)="onSelectionChange($event)"
            />
            @if (itemsCount() === 0) {
              <p
                data-testid="multi-select-empty-dataset"
                class="rounded-lg border border-dashed border-border bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground"
              >
                {{ content().emptyDatasetNotice }}
              </p>
            }
          </div>

          <div class="min-w-0 rounded-lg border border-border bg-background p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="text-sm font-semibold text-foreground">
                {{ content().selectedTitle }}
              </p>
              <span
                data-testid="multi-select-selected-count"
                class="text-xs font-medium text-muted-foreground"
              >
                {{ selectedCountLabel() }}
              </span>
            </div>

            @if (selectedNames().length > 0) {
              <ul
                data-testid="multi-select-selected-names"
                class="mt-3 flex flex-wrap gap-2"
                [attr.aria-label]="content().selectedTitle"
              >
                @for (name of selectedNames(); track name) {
                  <li
                    class="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground"
                  >
                    <vitral-icon name="check" size="sm" class="text-primary" />
                    <span class="break-words">{{ name }}</span>
                  </li>
                }
              </ul>
            } @else {
              <p
                data-testid="multi-select-selected-empty"
                class="mt-2 text-sm text-muted-foreground"
              >
                {{ content().selectedEmpty }}
              </p>
            }
          </div>

          <div class="flex min-w-0 flex-col gap-2">
            <p class="text-xs font-semibold text-foreground">
              {{ content().keyboardTitle }}
            </p>
            <ul class="flex flex-wrap gap-2">
              @for (hint of keyboardHints(); track hint) {
                <li
                  class="rounded-md border border-border bg-muted px-2 py-1 text-xs font-medium text-muted-foreground"
                >
                  {{ hint }}
                </li>
              }
            </ul>
          </div>
        </div>

        <div
          class="flex min-w-0 flex-col gap-4 self-start rounded-lg border border-border bg-muted/40 p-4"
          [attr.aria-label]="content().inspectorTitle"
          role="group"
        >
          <p
            class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            <vitral-icon name="search" size="sm" class="text-primary" />
            {{ content().inspectorTitle }}
          </p>

          <div class="min-w-0 rounded-md border border-border bg-background p-3">
            <p class="text-xs font-semibold text-foreground">
              {{ content().controlTitle }}
            </p>
            <p class="mt-0.5 text-xs leading-5 text-muted-foreground">
              {{ content().controlHint }}
            </p>
            <pre
              class="mt-2 max-w-full overflow-x-auto whitespace-pre-wrap rounded bg-muted px-2.5 py-2 text-xs leading-5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              tabindex="0"
            ><code data-testid="multi-select-selection" class="break-all font-mono">{{ selectionJson() }}</code></pre>
          </div>

          <div class="flex min-w-0 flex-col gap-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="text-xs font-semibold text-foreground">
                {{ content().eventsTitle }}
              </p>
              <span
                data-testid="multi-select-events-count"
                class="text-xs text-muted-foreground"
              >
                {{ eventsCountLabel() }}
              </span>
            </div>

            @if (eventLog().length > 0) {
              <ol class="flex max-h-44 min-w-0 flex-col gap-1.5 overflow-y-auto pr-1">
                @for (entry of eventLog(); track entry.index) {
                  <li
                    data-testid="multi-select-event"
                    class="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs"
                  >
                    <span class="font-medium text-foreground">
                      {{ eventLabel(entry.index) }}
                    </span>
                    <code class="break-all font-mono text-muted-foreground">{{
                      entry.payload
                    }}</code>
                  </li>
                }
              </ol>
            } @else {
              <p
                data-testid="multi-select-events-empty"
                class="text-xs leading-5 text-muted-foreground"
              >
                {{ content().eventsEmpty }}
              </p>
            }
          </div>
        </div>
      </div>

      <footer
        class="flex items-start gap-2 rounded-b-xl border-t border-border bg-muted/40 px-5 py-3 text-xs leading-5 text-muted-foreground"
      >
        <vitral-icon name="file" size="sm" class="mt-0.5" />
        <p data-testid="multi-select-dataset-note" class="min-w-0 break-words">
          {{ content().datasetNote }}
        </p>
      </footer>
    </div>
  `,
})
export class MultiSelectPreviewComponent implements PatternPreview {
  private readonly showcaseContent = inject(ShowcaseContentService);
  private nextEventIndex = 1;

  readonly scenario = input.required<VitralScenario<MultiSelectScenarioData>>();
  readonly controls = input.required<PlaygroundControlValues>();
  readonly control = new FormControl<VitralMultiSelectValue[]>([], { nonNullable: true });

  protected readonly content = computed(
    () => this.showcaseContent.content().previews.multiSelect,
  );
  protected readonly selection = signal<VitralMultiSelectValue[]>([]);
  protected readonly eventLog = signal<readonly SelectionEventEntry[]>([]);

  protected readonly itemsCount = computed(() => this.scenario().data.items.length);
  protected readonly isDisabled = computed(() => this.controls()['disabled'] === true);
  protected readonly scenarioTitle = computed(() =>
    this.showcaseContent.localize(this.scenario().title),
  );
  protected readonly placeholder = computed<string | undefined>(() => {
    const raw = this.controls()['placeholder'];

    return typeof raw === 'string' && raw.trim().length > 0 ? raw : undefined;
  });
  protected readonly selectionJson = computed(() => JSON.stringify(this.selection()));
  protected readonly selectedNames = computed(() => {
    const selected = this.selection();

    return this.scenario()
      .data.items.filter((item) => selected.includes(item.id))
      .map((item) => item.name);
  });
  protected readonly selectedCountLabel = computed(() =>
    this.showcaseContent.interpolate(this.content().selectedCount, {
      selected: this.selection().length,
      total: this.itemsCount(),
    }),
  );
  protected readonly eventsCountLabel = computed(() =>
    this.showcaseContent.interpolate(this.content().eventsCount, {
      count: this.eventLog().length,
    }),
  );
  protected readonly statusLabel = computed(() =>
    this.isDisabled() ? this.content().statusDisabled : this.content().statusActive,
  );
  protected readonly keyboardHints = computed(() => {
    const texts = this.content();

    return [
      texts.keyboardNavigate,
      texts.keyboardSelect,
      texts.keyboardClose,
      texts.keyboardSearch,
    ];
  });

  constructor() {
    effect(() => {
      const scenario = this.scenario();
      const values = [...scenario.data.selectedValues];

      this.control.setValue(values, { emitEvent: false });
      this.selection.set(values);
      this.eventLog.set([]);
      this.nextEventIndex = 1;
    });

    effect(() => {
      const disabled = this.controls()['disabled'] === true;

      if (disabled) {
        this.control.disable({ emitEvent: false });
      } else {
        this.control.enable({ emitEvent: false });
      }
    });
  }

  protected eventLabel(index: number): string {
    return this.showcaseContent.interpolate(this.content().eventEntry, { index });
  }

  protected onSelectionChange(values: VitralMultiSelectValue[]): void {
    this.selection.set(values);
    this.eventLog.update((entries) => [
      ...entries,
      {
        index: this.nextEventIndex++,
        payload: JSON.stringify(values),
      },
    ]);
  }
}
