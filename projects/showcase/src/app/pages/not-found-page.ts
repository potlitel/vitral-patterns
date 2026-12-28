import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ShowcaseContentService } from '../content/showcase-content.service';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex min-w-0 flex-col items-start gap-4" aria-labelledby="not-found-title">
      <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
        {{ page().eyebrow }}
      </p>
      <h1
        id="not-found-title"
        class="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
      >
        {{ page().title }}
      </h1>
      <p class="max-w-2xl text-base leading-7 text-muted-foreground">
        {{ page().description }}
      </p>
      <div class="flex flex-wrap gap-3">
        <a
          class="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          routerLink="/"
        >
          {{ page().backHome }}
        </a>
        <a
          class="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          routerLink="/patterns"
        >
          {{ page().backCatalog }}
        </a>
      </div>
    </section>
  `,
})
export class NotFoundPage {
  private readonly showcaseContent = inject(ShowcaseContentService);

  protected readonly page = computed(() => this.showcaseContent.content().pages.notFound);
}
