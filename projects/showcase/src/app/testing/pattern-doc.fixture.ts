import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import {
  demoScenarios,
  type DemoScenarioData,
  type VitralScenario,
  type VitralScenarioCollection,
} from '@vitral/fixtures';

import type {
  PatternDoc,
  PatternPreview,
  PlaygroundControlValues,
} from '../docs/pattern-doc.model';

@Component({
  selector: 'app-sample-pattern-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-testid="sample-preview" class="flex flex-col gap-1 text-sm">
      <p data-testid="sample-scenario">{{ scenario().id }}</p>
      <p data-testid="sample-items">{{ scenario().data.items.length }}</p>
      <p data-testid="sample-flag">{{ controls()['flag'] }}</p>
      <p data-testid="sample-title">{{ controls()['title'] }}</p>
      <p data-testid="sample-mode">{{ controls()['mode'] }}</p>
    </div>
  `,
})
export class SamplePatternPreviewComponent implements PatternPreview {
  readonly scenario = input.required<VitralScenario<DemoScenarioData>>();
  readonly controls = input.required<PlaygroundControlValues>();
}

export function createSamplePatternDoc(overrides: Partial<PatternDoc> = {}): PatternDoc {
  const scenarios: VitralScenarioCollection<DemoScenarioData> = demoScenarios;

  return {
    id: 'demo-pattern',
    title: { es: 'Pattern de ejemplo', en: 'Sample pattern' },
    description: {
      es: 'Pattern sintético para probar catálogo, ficha y playground.',
      en: 'Synthetic pattern used to test the catalog, entry and playground.',
    },
    scenarios,
    controls: [
      {
        key: 'flag',
        label: { es: 'Activar marca', en: 'Enable flag' },
        type: 'boolean',
        defaultValue: false,
      },
      {
        key: 'title',
        label: { es: 'Título', en: 'Title' },
        type: 'text',
        defaultValue: 'Hola',
      },
      {
        key: 'mode',
        label: { es: 'Modo', en: 'Mode' },
        type: 'select',
        defaultValue: 'all',
        options: [
          { value: 'all', label: { es: 'Todos', en: 'All' } },
          { value: 'active', label: { es: 'Activos', en: 'Active' } },
        ],
      },
    ],
    preview: SamplePatternPreviewComponent,
    snippets: [
      {
        id: 'sample-usage',
        language: 'ts',
        title: 'Uso básico',
        code: "import { Something } from '@vitral/patterns';",
      },
    ],
    ...overrides,
  };
}
