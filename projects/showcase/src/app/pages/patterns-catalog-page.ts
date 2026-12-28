import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ShowcaseContentService } from '../content/showcase-content.service';
import type { LocalizedText } from '../content/site-content.types';
import { VITRAL_PATTERN_DOCS } from '../docs/pattern-doc.registry';

@Component({
  selector: 'app-patterns-catalog-page',
  imports: [RouterLink],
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
      </header>

      @if (docs.length === 0) {
        <section
          role="status"
          class="rounded-xl border border-border bg-muted p-6"
          aria-labelledby="catalog-empty-title"
        >
          <h2 id="catalog-empty-title" class="text-lg font-semibold text-foreground">
            {{ page().emptyTitle }}
          </h2>
          <p class="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            {{ page().emptyDescription }}
          </p>
        </section>
      } @else {
        <ul class="grid min-w-0 gap-4 md:grid-cols-2" [attr.aria-label]="page().listLabel">
          @for (doc of docs; track doc.id) {
            <li class="min-w-0">
              <article
                class="flex h-full min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground"
              >
                <h2 class="break-words text-xl font-semibold">{{ localized(doc.title) }}</h2>
                <p class="flex-1 text-sm leading-6 text-muted-foreground">
                  {{ localized(doc.description) }}
                </p>
                <a
                  class="self-start rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  [routerLink]="['/patterns', doc.id]"
                  [attr.aria-label]="page().viewPattern + ': ' + localized(doc.title)"
                >
                  {{ page().viewPattern }}
                </a>
              </article>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class PatternsCatalogPage {
  private readonly showcaseContent = inject(ShowcaseContentService);

  protected readonly page = computed(
    () => this.showcaseContent.content().pages.patterns,
  );
  protected readonly docs = inject(VITRAL_PATTERN_DOCS);

  protected localized(text: LocalizedText): string {
    return this.showcaseContent.localize(text);
  }
}
