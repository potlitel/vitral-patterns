import { Component } from '@angular/core';

import { FIXTURES_PLACEHOLDER } from '@vitral/fixtures';
import { PATTERNS_PLACEHOLDER } from '@vitral/patterns';

@Component({
  selector: 'app-home-page',
  imports: [],
  template: `
    <main class="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <section
        class="mx-auto flex max-w-3xl flex-col gap-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-10 shadow-xl"
      >
        <p class="text-sm font-semibold uppercase tracking-[0.2em] text-sky-400">Vitral</p>
        <h1 class="text-4xl font-bold tracking-tight text-white">Patterns Workspace</h1>
        <p class="text-base leading-7 text-slate-300">
          Scaffold inicial del workspace Angular 20 para la librería de patterns reutilizables.
        </p>
        <ul class="grid gap-3 text-sm text-slate-200">
          <li class="rounded-lg border border-slate-700 bg-slate-950/60 px-4 py-3 font-mono">
            {{ patternsPlaceholder }}
          </li>
          <li class="rounded-lg border border-slate-700 bg-slate-950/60 px-4 py-3 font-mono">
            {{ fixturesPlaceholder }}
          </li>
        </ul>
      </section>
    </main>
  `,
})
export class HomePage {
  protected readonly patternsPlaceholder = PATTERNS_PLACEHOLDER;
  protected readonly fixturesPlaceholder = FIXTURES_PLACEHOLDER;
}
