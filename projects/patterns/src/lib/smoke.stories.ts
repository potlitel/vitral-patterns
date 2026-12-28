import type { Meta, StoryObj } from '@storybook/angular';

import { demoScenarios } from '@vitral/fixtures';
import { PATTERNS_PLACEHOLDER } from '@vitral/patterns';

const basicScenario = demoScenarios[0];

const meta: Meta = {
  title: 'Platform/Smoke',
  render: () => ({
    props: {
      patternsPlaceholder: PATTERNS_PLACEHOLDER,
      scenarioTitle: basicScenario.title.es,
      scenarioItemCount: basicScenario.data.items.length,
    },
    template: `
      <main class="min-h-screen bg-slate-950 p-10 text-slate-100">
        <section
          class="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
        >
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
            Storybook smoke
          </p>
          <h1 class="mt-3 text-3xl font-bold text-white">Vitral Patterns Workspace</h1>
          <p class="mt-4 rounded-lg bg-slate-950 px-4 py-3 font-mono text-sm text-slate-200">
            {{ patternsPlaceholder }}
          </p>
          <p class="mt-2 rounded-lg bg-slate-950 px-4 py-3 font-mono text-sm text-slate-200">
            {{ scenarioTitle }} · {{ scenarioItemCount }} ítems
          </p>
        </section>
      </main>
    `,
  }),
};

export default meta;

type Story = StoryObj;

export const Smoke: Story = {};
