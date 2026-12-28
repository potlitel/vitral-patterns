import { InjectionToken } from '@angular/core';

import type { PlaygroundControl, PatternDoc } from './pattern-doc.model';

const KEBAB_CASE_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/**
 * Registro tipado de patterns documentados. Por defecto está vacío hasta que se
 * extraigan los primeros patterns; los tests pueden sobrescribirlo con datos de
 * ejemplo.
 */
export const VITRAL_PATTERN_DOCS = new InjectionToken<readonly PatternDoc[]>(
  'VITRAL_PATTERN_DOCS',
  {
    providedIn: 'root',
    factory: () => [],
  },
);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function hasLocalizedText(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const text = value as Record<string, unknown>;
  return isNonEmptyString(text['es']) && isNonEmptyString(text['en']);
}

function validateControl(control: PlaygroundControl, path: string): string[] {
  const issues: string[] = [];

  if (!isNonEmptyString(control.key)) {
    issues.push(`${path}.key es obligatorio`);
  }

  if (!hasLocalizedText(control.label)) {
    issues.push(`${path}.label debe tener textos es/en no vacíos`);
  }

  if (!['boolean', 'text', 'select'].includes(control.type)) {
    issues.push(`${path}.type debe ser boolean, text o select`);
  }

  if (control.type === 'boolean') {
    if (typeof control.defaultValue !== 'boolean') {
      issues.push(`${path}.defaultValue debe ser booleano`);
    }
  } else {
    if (typeof control.defaultValue !== 'string') {
      issues.push(`${path}.defaultValue debe ser texto`);
    }
  }

  if (control.type === 'select') {
    const options = control.options ?? [];

    if (options.length === 0) {
      issues.push(`${path}.options debe incluir al menos una opción`);
    }

    const optionValues = new Set<string>();

    for (const [index, option] of options.entries()) {
      if (!isNonEmptyString(option.value)) {
        issues.push(`${path}.options[${index}].value es obligatorio`);
      }

      if (optionValues.has(option.value)) {
        issues.push(`${path}.options[${index}].value está duplicado`);
      }

      optionValues.add(option.value);

      if (!hasLocalizedText(option.label)) {
        issues.push(`${path}.options[${index}].label debe tener textos es/en no vacíos`);
      }
    }

    if (
      typeof control.defaultValue === 'string' &&
      control.defaultValue.length > 0 &&
      !optionValues.has(control.defaultValue)
    ) {
      issues.push(`${path}.defaultValue debe ser una de las opciones`);
    }
  }

  return issues;
}

/**
 * Valida un documento de pattern y devuelve la lista de problemas encontrados.
 * Un arreglo vacío significa que el documento cumple el contrato.
 */
export function validatePatternDoc(doc: PatternDoc): string[] {
  const issues: string[] = [];

  if (!isNonEmptyString(doc.id) || !KEBAB_CASE_PATTERN.test(doc.id)) {
    issues.push('id debe ser un slug kebab-case');
  }

  if (!hasLocalizedText(doc.title)) {
    issues.push('title debe tener textos es/en no vacíos');
  }

  if (!hasLocalizedText(doc.description)) {
    issues.push('description debe tener textos es/en no vacíos');
  }

  if (!Array.isArray(doc.scenarios) || doc.scenarios.length === 0) {
    issues.push('scenarios debe incluir al menos un escenario');
  } else {
    const scenarioIds = new Set<string>();

    for (const [index, scenario] of doc.scenarios.entries()) {
      const path = `scenarios[${index}]`;

      if (!isNonEmptyString(scenario.id) || !KEBAB_CASE_PATTERN.test(scenario.id)) {
        issues.push(`${path}.id debe ser un slug kebab-case`);
      } else if (scenarioIds.has(scenario.id)) {
        issues.push(`${path}.id está duplicado`);
      }

      if (isNonEmptyString(scenario.id)) {
        scenarioIds.add(scenario.id);
      }

      if (!hasLocalizedText(scenario.title)) {
        issues.push(`${path}.title debe tener textos es/en no vacíos`);
      }

      if (!hasLocalizedText(scenario.description)) {
        issues.push(`${path}.description debe tener textos es/en no vacíos`);
      }
    }
  }

  if (!Array.isArray(doc.controls)) {
    issues.push('controls debe ser un arreglo');
  } else {
    const controlKeys = new Set<string>();

    for (const [index, control] of doc.controls.entries()) {
      issues.push(...validateControl(control, `controls[${index}]`));

      if (controlKeys.has(control.key)) {
        issues.push(`controls[${index}].key está duplicado`);
      }

      controlKeys.add(control.key);
    }
  }

  if (typeof doc.preview !== 'function') {
    issues.push('preview debe ser un componente host');
  }

  if (!Array.isArray(doc.snippets) || doc.snippets.length === 0) {
    issues.push('snippets debe incluir al menos un snippet');
  } else {
    const snippetIds = new Set<string>();

    for (const [index, snippet] of doc.snippets.entries()) {
      const path = `snippets[${index}]`;

      if (!isNonEmptyString(snippet.id) || !KEBAB_CASE_PATTERN.test(snippet.id)) {
        issues.push(`${path}.id debe ser un slug kebab-case`);
      } else if (snippetIds.has(snippet.id)) {
        issues.push(`${path}.id está duplicado`);
      }

      if (isNonEmptyString(snippet.id)) {
        snippetIds.add(snippet.id);
      }

      if (!isNonEmptyString(snippet.language)) {
        issues.push(`${path}.language es obligatorio`);
      }

      if (!isNonEmptyString(snippet.code)) {
        issues.push(`${path}.code no puede estar vacío`);
      }
    }
  }

  return issues;
}

/**
 * Valida una colección de documentos y comprueba que los ids no se repitan.
 */
export function validatePatternDocs(docs: readonly PatternDoc[]): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();

  for (const [index, doc] of docs.entries()) {
    issues.push(...validatePatternDoc(doc).map((issue) => `patterns[${index}]: ${issue}`));

    if (ids.has(doc.id)) {
      issues.push(`patterns[${index}]: id duplicado "${doc.id}"`);
    }

    ids.add(doc.id);
  }

  return issues;
}
