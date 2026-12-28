import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ShowcaseContentService } from '../content/showcase-content.service';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-w-0 flex-col gap-10">
      <section class="flex min-w-0 flex-col gap-4" aria-labelledby="home-title">
        <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          {{ page().eyebrow }}
        </p>
        <h1
          id="home-title"
          class="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
        >
          {{ page().title }}
        </h1>
        <p class="max-w-3xl text-base leading-7 text-muted-foreground">
          {{ page().subtitle }}
        </p>
      </section>

      <ul class="grid min-w-0 gap-4 md:grid-cols-3">
        @for (card of cards(); track card.path) {
          <li class="min-w-0">
            <article
              class="flex h-full min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground"
            >
              <h2 class="text-lg font-semibold">{{ card.title }}</h2>
              <p class="flex-1 text-sm leading-6 text-muted-foreground">
                {{ card.description }}
              </p>
              <a
                class="self-start rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                [routerLink]="card.path"
              >
                {{ card.action }}
              </a>
            </article>
          </li>
        }
      </ul>

      <section
        class="rounded-xl border border-border bg-muted p-5"
        aria-labelledby="home-status-title"
      >
        <h2 id="home-status-title" class="text-base font-semibold text-foreground">
          {{ page().statusTitle }}
        </h2>
        <p class="mt-2 text-sm leading-6 text-muted-foreground">{{ page().statusText }}</p>
      </section>
    </div>
  `,
})
export class HomePage {
  private readonly showcaseContent = inject(ShowcaseContentService);

  protected readonly page = computed(() => this.showcaseContent.content().pages.home);
  protected readonly cards = computed(() => {
    const cards = this.page().cards;

    return [
      { path: '/guia', ...cards.guide },
      { path: '/patterns', ...cards.patterns },
      { path: '/laboratorio', ...cards.lab },
    ];
  });
}
