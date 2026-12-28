import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { demoScenarios } from '@vitral/fixtures';

import { ShowcaseContentService } from '../content/showcase-content.service';
import type { PlaygroundControl } from '../docs/pattern-doc.model';
import { LabPreviewComponent } from '../playground/lab-preview';
import { PlaygroundComponent } from '../playground/playground';

const LAB_CONTROLS: readonly PlaygroundControl[] = [
  {
    key: 'showCount',
    label: { es: 'Mostrar contador', en: 'Show counter' },
    type: 'boolean',
    defaultValue: true,
  },
  {
    key: 'heading',
    label: { es: 'Título de la vista previa', en: 'Preview heading' },
    type: 'text',
    defaultValue: '',
  },
  {
    key: 'statusFilter',
    label: { es: 'Filtrar por estado', en: 'Filter by status' },
    type: 'select',
    defaultValue: 'all',
    options: [
      { value: 'all', label: { es: 'Todos', en: 'All' } },
      { value: 'active', label: { es: 'Activos', en: 'Active' } },
      { value: 'inactive', label: { es: 'Inactivos', en: 'Inactive' } },
      { value: 'pending', label: { es: 'Pendientes', en: 'Pending' } },
    ],
  },
];

@Component({
  selector: 'app-lab-page',
  imports: [PlaygroundComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-w-0 flex-col gap-8">
      <header class="flex min-w-0 flex-col gap-3">
        <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          {{ page().eyebrow }}
        </p>
        <h1 class="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {{ page().title }}
        </h1>
        <p class="max-w-3xl text-base leading-7 text-muted-foreground">
          {{ page().subtitle }}
        </p>
        <p class="rounded-lg border border-border bg-muted px-4 py-3 text-sm leading-6 text-muted-foreground">
          {{ page().notice }}
        </p>
      </header>

      <section
        class="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-4 text-card-foreground sm:p-5"
        aria-labelledby="lab-demo-title"
      >
        <h2 id="lab-demo-title" class="text-xl font-semibold">
          {{ page().demoTitle }}
        </h2>
        <app-playground
          [scenarios]="scenarios"
          [controls]="controls"
          [preview]="preview"
        />
      </section>
    </div>
  `,
})
export class LabPage {
  private readonly showcaseContent = inject(ShowcaseContentService);

  protected readonly page = computed(() => this.showcaseContent.content().pages.lab);
  protected readonly scenarios = demoScenarios;
  protected readonly controls = LAB_CONTROLS;
  protected readonly preview = LabPreviewComponent;
}
