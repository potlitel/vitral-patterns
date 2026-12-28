import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ShowcaseContentService } from '../content/showcase-content.service';
import type { LocalizedText } from '../content/site-content.types';
import { CodeBlockComponent } from '../docs/code-block';
import { VITRAL_PATTERN_DOCS } from '../docs/pattern-doc.registry';
import { PlaygroundComponent } from '../playground/playground';
import { NotFoundPage } from './not-found-page';

@Component({
  selector: 'app-pattern-detail-page',
  imports: [RouterLink, PlaygroundComponent, CodeBlockComponent, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (doc(); as pattern) {
      <div class="flex min-w-0 flex-col gap-8">
        <header class="flex min-w-0 flex-col gap-3">
          <a
            class="self-start rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            routerLink="/patterns"
          >
            ← {{ page().backToCatalog }}
          </a>
          <h1 class="break-words text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {{ localized(pattern.title) }}
          </h1>
          <p class="max-w-3xl text-base leading-7 text-muted-foreground">
            {{ localized(pattern.description) }}
          </p>
        </header>

        <section
          class="flex min-w-0 flex-col gap-4"
          aria-labelledby="pattern-playground-title"
        >
          <h2 id="pattern-playground-title" class="text-2xl font-semibold tracking-tight">
            {{ page().playgroundTitle }}
          </h2>
          <app-playground
            [scenarios]="pattern.scenarios"
            [controls]="pattern.controls"
            [preview]="pattern.preview"
          />
        </section>

        <section class="flex min-w-0 flex-col gap-4" aria-labelledby="pattern-snippets-title">
          <h2 id="pattern-snippets-title" class="text-2xl font-semibold tracking-tight">
            {{ page().snippetsTitle }}
          </h2>
          @if (pattern.snippets.length > 0) {
            @for (snippet of pattern.snippets; track snippet.id) {
              <app-code-block [snippet]="snippet" />
            }
          } @else {
            <p class="text-sm text-muted-foreground">{{ page().noSnippets }}</p>
          }
        </section>
      </div>
    } @else {
      <app-not-found-page />
    }
  `,
})
export class PatternDetailPage {
  private readonly showcaseContent = inject(ShowcaseContentService);
  private readonly docs = inject(VITRAL_PATTERN_DOCS);

  readonly id = input.required<string>();

  protected readonly page = computed(
    () => this.showcaseContent.content().pages.patternDetail,
  );
  protected readonly doc = computed(
    () => this.docs.find((doc) => doc.id === this.id()) ?? null,
  );

  protected localized(text: LocalizedText): string {
    return this.showcaseContent.localize(text);
  }
}
