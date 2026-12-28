import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  type Type,
} from '@angular/core';

import type { VitralScenario, VitralScenarioCollection } from '@vitral/fixtures';

import { ShowcaseContentService } from '../content/showcase-content.service';
import type { LocalizedText } from '../content/site-content.types';
import type {
  PatternPreview,
  PlaygroundControl,
  PlaygroundControlValue,
  PlaygroundControlValues,
} from '../docs/pattern-doc.model';

@Component({
  selector: 'app-playground',
  imports: [NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="flex min-w-0 flex-col gap-5"
      [attr.aria-label]="texts().regionLabel"
    >
      @if (scenarios().length > 0) {
        <div class="flex min-w-0 flex-col gap-2">
          <label class="text-sm font-medium text-foreground" [attr.for]="scenarioSelectId">
            {{ texts().scenarioLabel }}
          </label>
          <select
            class="h-10 w-full max-w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            [id]="scenarioSelectId"
            [value]="selectedScenario()?.id ?? ''"
            (change)="onScenarioChange($event)"
          >
            @for (scenario of scenarios(); track scenario.id) {
              <option [value]="scenario.id" [selected]="scenario.id === selectedScenario()?.id">
                {{ localizeText(scenario.title) }}
              </option>
            }
          </select>

          @if (selectedScenario(); as scenario) {
            <p
              data-testid="playground-scenario-description"
              class="text-sm leading-6 text-muted-foreground"
            >
              {{ localizeText(scenario.description) }}
            </p>
          }
        </div>

        @if (controls().length > 0) {
          <fieldset class="min-w-0 rounded-lg border border-border bg-card p-4">
            <legend class="px-1 text-sm font-semibold text-card-foreground">
              {{ texts().controlsLegend }}
            </legend>
            <div class="grid gap-4 sm:grid-cols-2">
              @for (control of controls(); track control.key) {
                @let controlId = controlIdFor(control.key);

                <div class="flex min-w-0 flex-col gap-1.5">
                  @switch (control.type) {
                    @case ('boolean') {
                      <label
                        class="flex items-center gap-2 text-sm font-medium text-foreground"
                        [attr.for]="controlId"
                      >
                        <input
                          class="h-4 w-4 rounded border-input text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                          type="checkbox"
                          [id]="controlId"
                          [checked]="booleanValue(control.key)"
                          (change)="setBoolean(control.key, $event)"
                        />
                        <span>{{ localizeText(control.label) }}</span>
                      </label>
                    }
                    @case ('text') {
                      <label
                        class="text-sm font-medium text-foreground"
                        [attr.for]="controlId"
                      >
                        {{ localizeText(control.label) }}
                      </label>
                      <input
                        class="h-10 w-full max-w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        type="text"
                        [id]="controlId"
                        [value]="textValue(control.key)"
                        (input)="setText(control.key, $event)"
                      />
                    }
                    @case ('select') {
                      <label
                        class="text-sm font-medium text-foreground"
                        [attr.for]="controlId"
                      >
                        {{ localizeText(control.label) }}
                      </label>
                      <select
                        class="h-10 w-full max-w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        [id]="controlId"
                        [value]="textValue(control.key)"
                        (change)="setSelect(control.key, $event)"
                      >
                        @for (option of control.options ?? []; track option.value) {
                          <option
                            [value]="option.value"
                            [selected]="option.value === textValue(control.key)"
                          >
                            {{ localizeText(option.label) }}
                          </option>
                        }
                      </select>
                    }
                  }
                </div>
              }
            </div>
          </fieldset>
        }

        <section
          class="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-4"
          [attr.aria-label]="texts().previewTitle"
        >
          <h3 class="text-sm font-semibold text-card-foreground">
            {{ texts().previewTitle }}
          </h3>
          @if (previewInputs(); as inputs) {
            <div data-testid="playground-preview" class="min-w-0">
              <ng-container
                [ngComponentOutlet]="preview()"
                [ngComponentOutletInputs]="inputs"
              />
            </div>
          }
        </section>
      } @else {
        <p
          role="status"
          class="rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground"
        >
          {{ texts().noScenarios }}
        </p>
      }
    </section>
  `,
})
export class PlaygroundComponent {
  private static nextInstanceId = 0;
  private readonly instanceId = PlaygroundComponent.nextInstanceId++;
  private readonly showcaseContent = inject(ShowcaseContentService);
  private readonly selectedScenarioId = signal<string | null>(null);
  private readonly controlOverrides = signal<Record<string, PlaygroundControlValue>>({});

  readonly scenarios = input.required<VitralScenarioCollection<unknown>>();
  readonly controls = input.required<readonly PlaygroundControl[]>();
  readonly preview = input.required<Type<PatternPreview>>();

  protected readonly texts = computed(() => this.showcaseContent.content().playground);
  protected readonly scenarioSelectId = `playground-scenario-${this.instanceId}`;

  protected readonly selectedScenario = computed<VitralScenario<unknown> | null>(() => {
    const scenarios = this.scenarios();
    const selectedId = this.selectedScenarioId();

    return scenarios.find((scenario) => scenario.id === selectedId) ?? scenarios[0] ?? null;
  });

  protected readonly controlValues = computed<PlaygroundControlValues>(() => {
    const overrides = this.controlOverrides();
    const values: Record<string, PlaygroundControlValue> = {};

    for (const control of this.controls()) {
      values[control.key] = Object.prototype.hasOwnProperty.call(overrides, control.key)
        ? overrides[control.key]
        : control.defaultValue;
    }

    return values;
  });

  protected readonly previewInputs = computed<Record<string, unknown> | null>(() => {
    const scenario = this.selectedScenario();

    if (!scenario) {
      return null;
    }

    return {
      scenario,
      controls: this.controlValues(),
    };
  });

  protected controlIdFor(key: string): string {
    return `playground-${this.instanceId}-control-${key}`;
  }

  protected localizeText(text: LocalizedText): string {
    return this.showcaseContent.localize(text);
  }

  protected booleanValue(key: string): boolean {
    return this.controlValues()[key] === true;
  }

  protected textValue(key: string): string {
    const value = this.controlValues()[key];
    return typeof value === 'string' ? value : '';
  }

  protected onScenarioChange(event: Event): void {
    const select = event.target as HTMLSelectElement | null;

    if (select) {
      this.selectedScenarioId.set(select.value);
    }
  }

  protected setBoolean(key: string, event: Event): void {
    const input = event.target as HTMLInputElement | null;

    if (input) {
      this.setControlValue(key, input.checked);
    }
  }

  protected setText(key: string, event: Event): void {
    const input = event.target as HTMLInputElement | null;

    if (input) {
      this.setControlValue(key, input.value);
    }
  }

  protected setSelect(key: string, event: Event): void {
    const select = event.target as HTMLSelectElement | null;

    if (select) {
      this.setControlValue(key, select.value);
    }
  }

  private setControlValue(key: string, value: PlaygroundControlValue): void {
    this.controlOverrides.update((current) => ({
      ...current,
      [key]: value,
    }));
  }
}
