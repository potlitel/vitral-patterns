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
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';

import {
  multiSelectScenarios,
  type MultiSelectScenarioData,
  type VitralScenario,
} from '@vitral/fixtures';
import { VitralMultiSelect, type VitralMultiSelectValue } from '@vitral/patterns';
import { VitralIcon } from '@vitral/patterns/foundation';
import { VITRAL_DEFAULT_DICTIONARIES, VitralI18nService } from '@vitral/patterns/i18n';

function scenarioById(id: string): VitralScenario<MultiSelectScenarioData> {
  const scenario = multiSelectScenarios.find((item) => item.id === id);

  if (!scenario) {
    throw new Error(`Escenario multi-select desconocido: ${id}`);
  }

  return scenario;
}

interface StoryEventEntry {
  readonly index: number;
  readonly payload: string;
}

@Component({
  selector: 'vitral-storybook-multi-select',
  imports: [VitralMultiSelect, ReactiveFormsModule, VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex w-full min-w-0 max-w-3xl flex-col rounded-xl border border-border bg-card text-card-foreground shadow-sm"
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
            <p
              data-testid="story-scenario-title"
              class="break-words text-base font-semibold text-card-foreground"
            >
              {{ scenarioTitle() }}
            </p>
            <p
              data-testid="story-scenario-description"
              class="max-w-xl text-sm leading-6 text-muted-foreground"
            >
              {{ scenarioDescription() }}
            </p>
          </div>
        </div>

        <span
          class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground"
        >
          <vitral-icon name="file" size="sm" />
          <span data-testid="story-items-count">{{ scenario().data.items.length }}</span>
          <span>{{ listLabel() }}</span>
        </span>
      </header>

      <div
        class="grid min-w-0 gap-5 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,15rem)]"
      >
        <div class="flex min-w-0 flex-col gap-4">
          <div class="flex min-w-0 flex-col gap-2">
            <p class="text-sm font-semibold text-foreground">{{ listLabel() }}</p>
            <vitral-multi-select
              [items]="scenario().data.items"
              bindLabel="name"
              bindValue="id"
              [ariaLabel]="listLabel()"
              [formControl]="control"
              (selectionChange)="handleSelection($event)"
            />
          </div>

          <div class="flex min-w-0 flex-col gap-2">
            <p
              data-testid="story-selected-count"
              class="text-xs font-medium text-muted-foreground"
            >
              {{ selectedCountLabel() }}
            </p>
            @if (selectedNames().length > 0) {
              <ul
                data-testid="story-selected-names"
                class="flex flex-wrap gap-2"
                [attr.aria-label]="selectedCountLabel()"
              >
                @for (name of selectedNames(); track name) {
                  <li
                    class="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground"
                  >
                    <vitral-icon name="check" size="sm" class="text-primary" />
                    <span class="break-words">{{ name }}</span>
                  </li>
                }
              </ul>
            }
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <kbd
              class="rounded border border-border bg-muted px-2 py-1 font-mono text-foreground"
            >
              ↑ ↓
            </kbd>
            <kbd
              class="rounded border border-border bg-muted px-2 py-1 font-mono text-foreground"
            >
              Enter
            </kbd>
            <kbd
              class="rounded border border-border bg-muted px-2 py-1 font-mono text-foreground"
            >
              Esc
            </kbd>
            <span>{{ searchLabel() }}</span>
          </div>
        </div>

        <div
          class="flex min-w-0 flex-col gap-3 self-start rounded-lg border border-border bg-muted/40 p-4"
        >
          <div class="min-w-0 rounded-md border border-border bg-background p-3">
            <p class="text-xs font-semibold text-foreground">FormControl</p>
            <pre
              class="mt-2 max-w-full overflow-x-auto whitespace-pre-wrap rounded bg-muted px-2.5 py-2 text-xs leading-5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              tabindex="0"
            ><code data-testid="selection-value" class="break-all font-mono">{{ selectionJson() }}</code></pre>
          </div>

          <div class="flex min-w-0 flex-col gap-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="text-xs font-semibold text-foreground">selectionChange</p>
              <span
                data-testid="story-events-count"
                class="text-xs text-muted-foreground"
              >
                {{ eventLog().length }}
              </span>
            </div>

            @if (eventLog().length > 0) {
              <ol class="flex max-h-36 min-w-0 flex-col gap-1.5 overflow-y-auto pr-1">
                @for (entry of eventLog(); track entry.index) {
                  <li
                    data-testid="story-event"
                    class="flex min-w-0 flex-col gap-0.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs"
                  >
                    <span class="font-medium text-foreground">#{{ entry.index }}</span>
                    <code class="break-all font-mono text-muted-foreground">{{
                      entry.payload
                    }}</code>
                  </li>
                }
              </ol>
            } @else {
              <p data-testid="story-events-empty" class="text-xs text-muted-foreground">
                —
              </p>
            }
          </div>
        </div>
      </div>

      <footer
        class="flex flex-wrap items-center justify-between gap-2 rounded-b-xl border-t border-border bg-muted/40 px-5 py-3 text-xs text-muted-foreground"
      >
        <span class="inline-flex items-center gap-1.5">
          <vitral-icon name="file" size="sm" />
          @vitral/fixtures
        </span>
        <code class="break-all font-mono">multiSelectScenarios · {{ scenario().id }}</code>
      </footer>
    </div>
  `,
})
class MultiSelectStoryHost {
  private readonly i18n = inject(VitralI18nService);
  private nextEventIndex = 1;

  readonly scenarioId = input.required<string>();
  readonly disabled = input(false);

  readonly control = new FormControl<VitralMultiSelectValue[]>([], { nonNullable: true });
  protected readonly selection = signal<VitralMultiSelectValue[]>([]);
  protected readonly eventLog = signal<readonly StoryEventEntry[]>([]);

  protected readonly scenario = computed(() => scenarioById(this.scenarioId()));
  protected readonly scenarioTitle = computed(
    () => this.scenario().title[this.i18n.locale()],
  );
  protected readonly scenarioDescription = computed(
    () => this.scenario().description[this.i18n.locale()],
  );
  protected readonly listLabel = computed(() => this.i18n.t('vitral.multiSelect.listLabel'));
  protected readonly searchLabel = computed(() => this.i18n.t('vitral.common.search'));
  protected readonly selectedCountLabel = computed(() =>
    this.i18n.t('vitral.multiSelect.selectedCount', {
      count: this.selection().length,
    }),
  );
  protected readonly selectionJson = computed(() => JSON.stringify(this.selection()));
  protected readonly selectedNames = computed(() => {
    const selected = this.selection();

    return this.scenario()
      .data.items.filter((item) => selected.includes(item.id))
      .map((item) => item.name);
  });

  constructor() {
    effect(() => {
      const values = [...this.scenario().data.selectedValues];
      this.control.setValue(values, { emitEvent: false });
      this.selection.set(values);
      this.eventLog.set([]);
      this.nextEventIndex = 1;
    });

    effect(() => {
      if (this.disabled()) {
        this.control.disable({ emitEvent: false });
      } else {
        this.control.enable({ emitEvent: false });
      }
    });
  }

  protected handleSelection(values: VitralMultiSelectValue[]): void {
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

const meta: Meta<MultiSelectStoryHost> = {
  title: 'Patterns/MultiSelect',
  component: MultiSelectStoryHost,
  parameters: {
    a11y: {
      test: 'error',
    },
  },
  args: {
    scenarioId: 'basic',
    disabled: false,
  },
  argTypes: {
    scenarioId: {
      control: 'select',
      options: multiSelectScenarios.map((scenario) => scenario.id),
    },
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<MultiSelectStoryHost>;

export const Basic: Story = {
  args: {
    scenarioId: 'basic',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scenario = scenarioById('basic');

    expect(canvas.getByTestId('story-scenario-title').textContent?.trim()).toBe(
      scenario.title.es,
    );
    expect(canvas.getByTestId('story-scenario-description').textContent?.trim()).toBe(
      scenario.description.es,
    );
    expect(canvas.getByTestId('story-items-count').textContent?.trim()).toBe('6');
    expect(canvas.getByTestId('story-selected-count').textContent?.trim()).toBe(
      '0 seleccionados',
    );
  },
};

export const Empty: Story = {
  args: {
    scenarioId: 'empty',
  },
};

export const ManyItems: Story = {
  args: {
    scenarioId: 'many-items',
  },
};

export const Preselected: Story = {
  args: {
    scenarioId: 'preselected',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scenario = scenarioById('preselected');
    const dictionary = VITRAL_DEFAULT_DICTIONARIES.es;
    const trigger = canvas.getByRole('button', {
      name: new RegExp(dictionary['vitral.multiSelect.listLabel']),
    });

    expect(canvas.getByTestId('story-items-count').textContent?.trim()).toBe('6');
    expect(trigger.textContent?.trim()).toBe('2 seleccionados');
    expect(canvas.getByTestId('selection-value').textContent?.trim()).toBe(
      JSON.stringify(scenario.data.selectedValues),
    );
    expect(canvas.getByTestId('story-selected-count').textContent?.trim()).toBe(
      '2 seleccionados',
    );
    expect(canvas.getByTestId('story-selected-names').textContent).toContain(
      scenario.data.items[0].name,
    );
  },
};

export const Disabled: Story = {
  args: {
    scenarioId: 'basic',
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dictionary = VITRAL_DEFAULT_DICTIONARIES.es;
    const trigger = canvas.getByRole('button', {
      name: new RegExp(dictionary['vitral.multiSelect.listLabel']),
    });

    expect(trigger.hasAttribute('disabled')).toBe(true);
  },
};

export const SearchAndSelect: Story = {
  args: {
    scenarioId: 'basic',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scenario = scenarioById('basic');
    const firstItem = scenario.data.items[0];
    const dictionary = VITRAL_DEFAULT_DICTIONARIES.es;
    const trigger = canvas.getByRole('button', {
      name: new RegExp(dictionary['vitral.multiSelect.listLabel']),
    });
    const nameParts = firstItem.name.split(' ');
    const searchTerm = nameParts[nameParts.length - 1];

    expect(canvas.getByTestId('selection-value').textContent?.trim()).toBe('[]');
    expect(trigger.textContent?.trim()).toBe(dictionary['vitral.multiSelect.placeholder']);

    await userEvent.click(trigger);
    const search = canvas.getByRole('searchbox', {
      name: dictionary['vitral.common.search'],
    });
    await userEvent.type(search, searchTerm);

    const option = canvas.getByRole('option', { name: firstItem.name });
    await userEvent.click(option);

    expect(trigger.textContent?.trim()).toBe('1 seleccionados');
    expect(canvas.getByTestId('selection-value').textContent?.trim()).toBe(
      JSON.stringify([firstItem.id]),
    );
    expect(canvas.getByTestId('story-events-count').textContent?.trim()).toBe('1');
    expect(canvas.getByTestId('story-event').textContent).toContain(firstItem.id);

    await userEvent.click(
      canvas.getByRole('button', { name: `Quitar ${firstItem.name}` }),
    );

    expect(trigger.textContent?.trim()).toBe(dictionary['vitral.multiSelect.placeholder']);
    expect(canvas.getByTestId('selection-value').textContent?.trim()).toBe('[]');
    expect(canvas.getByTestId('story-events-count').textContent?.trim()).toBe('2');
  },
};

export const KeyboardNavigation: Story = {
  args: {
    scenarioId: 'basic',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scenario = scenarioById('basic');
    const firstItem = scenario.data.items[0];
    const dictionary = VITRAL_DEFAULT_DICTIONARIES.es;
    const trigger = canvas.getByRole('button', {
      name: new RegExp(dictionary['vitral.multiSelect.listLabel']),
    });

    trigger.focus();
    await userEvent.keyboard('{Enter}');

    const search = canvas.getByRole('searchbox', {
      name: dictionary['vitral.common.search'],
    });
    expect(document.activeElement).toBe(search);

    await userEvent.keyboard('{ArrowDown}');
    const option = canvas.getByRole('option', { name: firstItem.name });
    expect(search.getAttribute('aria-activedescendant')).toBe(option.id);
    expect(option.classList.contains('bg-accent')).toBe(true);

    await userEvent.keyboard('{Enter}');
    expect(canvas.getByTestId('selection-value').textContent?.trim()).toBe(
      JSON.stringify([firstItem.id]),
    );
    expect(canvas.getByTestId('story-events-count').textContent?.trim()).toBe('1');
    expect(
      canvas.getByRole('option', { name: firstItem.name }).getAttribute('aria-selected'),
    ).toBe('true');

    await userEvent.keyboard('{Escape}');
    expect(canvas.queryByRole('searchbox')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  },
};
