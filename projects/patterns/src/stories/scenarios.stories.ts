import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';

import {
  demoScenarios,
  type DemoScenarioData,
  type VitralScenario,
} from '@vitral/fixtures';
import { VitralButton, VitralIcon } from '@vitral/patterns/foundation';
import { VitralI18nService } from '@vitral/patterns/i18n';

function scenarioById(id: string): VitralScenario<DemoScenarioData> {
  const scenario = demoScenarios.find((item) => item.id === id);

  if (!scenario) {
    throw new globalThis.Error(`Escenario demo desconocido: ${id}`);
  }

  return scenario;
}

@Component({
  selector: 'vitral-storybook-scenario',
  imports: [VitralButton, VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      data-testid="scenario-card"
      class="flex w-full max-w-2xl flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground"
    >
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div class="space-y-1">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {{ scenario().id }}
          </p>
          <h2 data-testid="scenario-title" class="text-xl font-semibold">{{ title() }}</h2>
          <p data-testid="scenario-description" class="text-sm text-foreground">
            {{ description() }}
          </p>
        </div>
        <vitral-button variant="outline" size="sm">
          <vitral-icon name="filter" size="sm" />
          {{ i18n.t('vitral.common.search') }}
        </vitral-button>
      </header>

      @if (scenario().data.state === 'loading') {
        <p
          data-testid="scenario-loading"
          class="flex items-center gap-2 rounded-md bg-muted px-4 py-3 text-sm text-foreground"
        >
          <vitral-icon name="loader" size="sm" />
          {{ i18n.t('vitral.common.loading') }}
        </p>
      } @else if (scenario().data.state === 'error') {
        <p
          data-testid="scenario-error"
          class="flex items-center gap-2 rounded-md border border-destructive/40 bg-muted px-4 py-3 text-sm text-foreground"
        >
          <vitral-icon name="circleX" size="sm" class="text-destructive" />
          {{ i18n.t('vitral.common.noResults') }}
        </p>
      } @else if (items().length === 0) {
        <p
          data-testid="scenario-empty"
          class="flex items-center gap-2 rounded-md bg-muted px-4 py-3 text-sm text-foreground"
        >
          <vitral-icon name="file" size="sm" />
          {{ i18n.t('vitral.common.noResults') }}
        </p>
      } @else {
        <ul data-testid="scenario-items" class="grid gap-2">
          @for (item of items(); track item.id) {
            <li
              class="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <span class="font-medium text-foreground">{{ item.name }}</span>
              <span class="rounded bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                {{ item.category }}
              </span>
            </li>
          }
        </ul>
      }
    </article>
  `,
})
class ScenarioStoryHost {
  readonly scenarioId = input.required<string>();
  protected readonly i18n = inject(VitralI18nService);
  protected readonly scenario = computed(() => scenarioById(this.scenarioId()));
  protected readonly title = computed(() => this.scenario().title[this.i18n.locale()]);
  protected readonly description = computed(
    () => this.scenario().description[this.i18n.locale()],
  );
  protected readonly items = computed(() => this.scenario().data.items);
}

const meta: Meta<ScenarioStoryHost> = {
  title: 'Platform/Lab/Scenarios',
  component: ScenarioStoryHost,
  args: {
    scenarioId: 'basic',
  },
  argTypes: {
    scenarioId: {
      control: 'select',
      options: ['basic', 'empty', 'loading', 'error', 'many-items'],
    },
  },
};

export default meta;
type Story = StoryObj<ScenarioStoryHost>;

export const Basic: Story = {
  args: {
    scenarioId: 'basic',
  },
  play: async ({ canvasElement, globals }) => {
    const locale = globals['locale'] === 'en' ? 'en' : 'es';
    const scenario = scenarioById('basic');
    const title = canvasElement.querySelector('[data-testid="scenario-title"]');
    const description = canvasElement.querySelector('[data-testid="scenario-description"]');
    const items = canvasElement.querySelectorAll('[data-testid="scenario-items"] li');

    expect(title?.textContent?.trim()).toBe(scenario.title[locale]);
    expect(description?.textContent?.trim()).toBe(scenario.description[locale]);
    expect(items.length).toBe(scenario.data.items.length);
  },
};

export const Empty: Story = {
  args: {
    scenarioId: 'empty',
  },
};

export const Loading: Story = {
  args: {
    scenarioId: 'loading',
  },
};

export const Error: Story = {
  args: {
    scenarioId: 'error',
  },
};

export const ManyItems: Story = {
  args: {
    scenarioId: 'many-items',
  },
};
