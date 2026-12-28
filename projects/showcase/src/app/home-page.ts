import { Component, signal } from '@angular/core';

import { demoScenarios } from '@vitral/fixtures';
import { PATTERNS_PLACEHOLDER } from '@vitral/patterns';
import { VitralButton, VitralIcon } from '@vitral/patterns/foundation';

@Component({
  selector: 'app-home-page',
  imports: [VitralButton, VitralIcon],
  template: `
    <main class="min-h-screen bg-background px-6 py-16 text-foreground">
      <section
        class="mx-auto flex max-w-3xl flex-col gap-6 rounded-2xl border border-border bg-card p-10 text-card-foreground shadow-xl"
      >
        <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Vitral</p>
        <h1 class="text-4xl font-bold tracking-tight">Patterns Workspace</h1>
        <p class="text-base leading-7 text-muted-foreground">
          Scaffold inicial del workspace Angular 20 para la librería de patterns reutilizables.
        </p>
        <ul class="grid gap-3 text-sm">
          <li class="rounded-lg border border-border bg-muted px-4 py-3 font-mono">
            {{ patternsPlaceholder }}
          </li>
          <li class="rounded-lg border border-border bg-muted px-4 py-3">
            <p class="font-mono">{{ demoScenarios.length }} escenarios demo de fixtures</p>
            <ul class="mt-2 flex flex-wrap gap-2" aria-label="Escenarios demo de fixtures">
              @for (scenario of demoScenarios; track scenario.id) {
                <li class="rounded border border-border bg-background px-2 py-1 font-mono text-xs">
                  {{ scenario.id }} · {{ scenario.title.es }}
                </li>
              }
            </ul>
          </li>
        </ul>

        <!-- Sección temporal de foundation; será reemplazada por add-showcase-docs. -->
        <section
          class="flex flex-col gap-4 rounded-xl border border-border bg-background p-6"
          aria-labelledby="foundation-smoke-title"
        >
          <h2 id="foundation-smoke-title" class="text-lg font-semibold">Foundation smoke</h2>
          <div class="flex flex-wrap items-center gap-3">
            <vitral-button variant="default" size="default">
              <vitral-icon name="check" size="sm" />
              Botón de ejemplo
            </vitral-button>
            <vitral-button variant="outline" size="sm">Variante outline</vitral-button>
            <button
              type="button"
              role="switch"
              data-testid="theme-toggle"
              class="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              [attr.aria-checked]="isDark()"
              (click)="toggleTheme()"
            >
              <vitral-icon [name]="isDark() ? 'sun' : 'moon'" size="sm" />
              {{ isDark() ? 'Tema claro' : 'Tema oscuro' }}
            </button>
            <vitral-icon name="search" size="lg" label="Buscar" />
          </div>
        </section>
      </section>
    </main>
  `,
})
export class HomePage {
  protected readonly patternsPlaceholder = PATTERNS_PLACEHOLDER;
  protected readonly demoScenarios = demoScenarios;
  protected readonly isDark = signal(false);

  protected toggleTheme(): void {
    this.isDark.update((dark) => !dark);
    document.documentElement.classList.toggle('dark', this.isDark());
  }
}
