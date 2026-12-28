import type { Type } from '@angular/core';
import type { VitralScenarioCollection } from '@vitral/fixtures';

import type { CodeSnippet, LocalizedText } from '../content/site-content.types';

export type { CodeSnippet, LocalizedText } from '../content/site-content.types';

export type PlaygroundControlType = 'boolean' | 'text' | 'select';
export type PlaygroundControlValue = boolean | string;
export type PlaygroundControlValues = Readonly<Record<string, PlaygroundControlValue>>;

export interface PlaygroundControlOption {
  readonly value: string;
  readonly label: LocalizedText;
}

export interface PlaygroundControl {
  readonly key: string;
  readonly label: LocalizedText;
  readonly type: PlaygroundControlType;
  readonly defaultValue: PlaygroundControlValue;
  readonly options?: readonly PlaygroundControlOption[];
}

/**
 * Contrato del componente host de preview de un pattern. El componente expone
 * los inputs de señal `scenario` (`VitralScenario<TData>`) y `controls`
 * (`PlaygroundControlValues`) para recibir el escenario seleccionado y los
 * valores actuales del playground. Los tipos se mantienen abiertos porque cada
 * pattern define el payload concreto de sus escenarios.
 */
export interface PatternPreview {
  readonly scenario: unknown;
  readonly controls: unknown;
}

export interface PatternDoc {
  readonly id: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly scenarios: VitralScenarioCollection<unknown>;
  readonly controls: readonly PlaygroundControl[];
  readonly preview: Type<PatternPreview>;
  readonly snippets: readonly CodeSnippet[];
}
