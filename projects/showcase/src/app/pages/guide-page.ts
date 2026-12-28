import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { ShowcaseContentService } from '../content/showcase-content.service';
import { GUIDE_SECTION_IDS } from '../content/site-content.types';
import { CodeBlockComponent } from '../docs/code-block';

@Component({
  selector: 'app-guide-page',
  imports: [CodeBlockComponent],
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

        <nav class="pt-2" [attr.aria-label]="page().tocLabel">
          <ul class="flex flex-wrap gap-x-4 gap-y-2">
            @for (section of sections(); track section.id) {
              <li>
                <a
                  class="rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  [href]="'#guide-' + section.id"
                >
                  {{ section.title }}
                </a>
              </li>
            }
          </ul>
        </nav>
      </header>

      <div class="flex min-w-0 flex-col gap-10">
        @for (section of sections(); track section.id) {
          <section
            class="flex min-w-0 flex-col gap-3"
            [id]="'guide-' + section.id"
            [attr.aria-labelledby]="'guide-' + section.id + '-title'"
          >
            <h2
              class="text-2xl font-semibold tracking-tight text-foreground"
              [id]="'guide-' + section.id + '-title'"
            >
              {{ section.title }}
            </h2>
            <p class="text-base font-medium leading-7 text-foreground">{{ section.summary }}</p>
            @for (paragraph of section.paragraphs; track $index) {
              <p class="text-sm leading-6 text-muted-foreground">{{ paragraph }}</p>
            }
            <div class="flex min-w-0 flex-col gap-4 pt-1">
              @for (snippet of section.snippets; track snippet.id) {
                <app-code-block [snippet]="snippet" />
              }
            </div>
          </section>
        }
      </div>
    </div>
  `,
})
export class GuidePage {
  private readonly showcaseContent = inject(ShowcaseContentService);

  protected readonly page = computed(() => this.showcaseContent.content().pages.guide);
  protected readonly sections = computed(() => {
    const sections = this.page().sections;
    return GUIDE_SECTION_IDS.map((id) => sections[id]);
  });
}
