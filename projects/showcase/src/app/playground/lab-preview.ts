import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import type {
  DemoItemStatus,
  DemoScenarioData,
  VitralScenario,
} from '@vitral/fixtures';
import { VitralIcon } from '@vitral/patterns/foundation';

import { ShowcaseContentService } from '../content/showcase-content.service';
import type {
  PatternPreview,
  PlaygroundControlValues,
} from '../docs/pattern-doc.model';

type StatusFilter = 'all' | DemoItemStatus;

@Component({
  selector: 'app-lab-preview',
  imports: [VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-w-0 flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h4
          data-testid="lab-preview-heading"
          class="min-w-0 break-words text-base font-semibold text-card-foreground"
        >
          {{ heading() }}
        </h4>
        <span
          data-testid="lab-preview-state"
          class="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
        >
          {{ stateLabel() }}
        </span>
      </div>

      @if (showCount()) {
        <p data-testid="lab-preview-count" class="text-sm text-muted-foreground">
          {{ itemCountLabel() }}
        </p>
      }

      @if (state() === 'loading') {
        <p class="flex items-center gap-2 text-sm text-muted-foreground">
          <vitral-icon name="loader" size="sm" class="animate-spin" />
          {{ previewTexts().loading }}
        </p>
      } @else if (state() === 'error') {
        <p class="flex items-center gap-2 text-sm text-foreground">
          <vitral-icon name="circleX" size="sm" />
          {{ previewTexts().error }}
        </p>
      } @else if (visibleItems().length === 0) {
        <p class="text-sm text-muted-foreground">{{ previewTexts().empty }}</p>
      } @else {
        <ul
          class="grid min-w-0 gap-2 sm:grid-cols-2"
          [attr.aria-label]="previewTexts().listLabel"
        >
          @for (item of visibleItems(); track item.id) {
            <li class="min-w-0 rounded-md border border-border bg-background p-3 text-sm">
              <p class="break-words font-medium text-foreground">{{ item.name }}</p>
              <p class="break-words text-xs text-muted-foreground">
                {{ item.category }} · {{ statusLabel(item.status) }}
              </p>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class LabPreviewComponent implements PatternPreview {
  private readonly showcaseContent = inject(ShowcaseContentService);

  readonly scenario = input.required<VitralScenario<DemoScenarioData>>();
  readonly controls = input.required<PlaygroundControlValues>();

  protected readonly previewTexts = computed(
    () => this.showcaseContent.content().pages.lab.preview,
  );
  protected readonly state = computed(() => this.scenario().data.state);
  protected readonly allItems = computed(() => this.scenario().data.items);
  protected readonly filter = computed<StatusFilter>(() => {
    const value = this.controls()['statusFilter'];

    return value === 'active' || value === 'inactive' || value === 'pending' ? value : 'all';
  });
  protected readonly visibleItems = computed(() => {
    const filter = this.filter();
    const items = this.allItems();

    return filter === 'all' ? items : items.filter((item) => item.status === filter);
  });
  protected readonly showCount = computed(() => this.controls()['showCount'] !== false);
  protected readonly heading = computed(() => {
    const value = this.controls()['heading'];

    return typeof value === 'string' && value.trim().length > 0
      ? value
      : this.previewTexts().title;
  });
  protected readonly stateLabel = computed(() => {
    const texts = this.previewTexts();

    return this.showcaseContent.interpolate(texts.stateLabel, {
      state: texts.states[this.state()],
    });
  });
  protected readonly itemCountLabel = computed(() =>
    this.showcaseContent.interpolate(this.previewTexts().itemCount, {
      count: this.visibleItems().length,
    }),
  );

  protected statusLabel(status: DemoItemStatus): string {
    return this.previewTexts().statuses[status];
  }
}
