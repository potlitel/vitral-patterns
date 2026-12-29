import { multiSelectScenarios } from '@vitral/fixtures';
import { VITRAL_DEFAULT_DICTIONARIES } from '@vitral/patterns/i18n';

import { appConfig } from '../app.config';
import { MultiSelectPreviewComponent } from './multi-select-preview';
import { multiSelectPatternDoc } from './multi-select.doc';
import { VITRAL_PATTERN_DOCS, validatePatternDocs } from './pattern-doc.registry';

describe('multiSelectPatternDoc', () => {
  it('cumple el contrato PatternDoc sin problemas de validación', () => {
    expect(validatePatternDocs([multiSelectPatternDoc])).toEqual([]);
  });

  it('se registra en appConfig como documento del catálogo', () => {
    const provider = appConfig.providers.find(
      (candidate) =>
        typeof candidate === 'object' &&
        candidate !== null &&
        'provide' in candidate &&
        candidate.provide === VITRAL_PATTERN_DOCS,
    );

    expect(provider).toBeDefined();
    expect((provider as { useValue?: unknown }).useValue).toEqual([multiSelectPatternDoc]);
  });

  it('define id, título y descripción bilingües del pattern', () => {
    expect(multiSelectPatternDoc.id).toBe('multi-select');
    expect(multiSelectPatternDoc.title).toEqual({
      es: 'Selección múltiple',
      en: 'Multi select',
    });
    expect(multiSelectPatternDoc.description.es.trim().length).toBeGreaterThan(0);
    expect(multiSelectPatternDoc.description.en.trim().length).toBeGreaterThan(0);
  });

  it('reutiliza la colección compartida de escenarios de fixtures', () => {
    expect(multiSelectPatternDoc.scenarios).toBe(multiSelectScenarios);
    expect(multiSelectPatternDoc.preview).toBe(MultiSelectPreviewComponent);
  });

  it('expone los controles disabled y placeholder con sus valores por defecto', () => {
    expect(
      multiSelectPatternDoc.controls.map((control) => ({
        key: control.key,
        type: control.type,
        defaultValue: control.defaultValue,
      })),
    ).toEqual([
      { key: 'disabled', type: 'boolean', defaultValue: false },
      { key: 'placeholder', type: 'text', defaultValue: '' },
    ]);

    for (const control of multiSelectPatternDoc.controls) {
      expect(control.label.es.trim().length).toBeGreaterThan(0);
      expect(control.label.en.trim().length).toBeGreaterThan(0);
    }
  });

  it('publica los snippets multi-select-form y multi-select-provider con la API real', () => {
    expect(multiSelectPatternDoc.snippets.map((snippet) => snippet.id)).toEqual([
      'multi-select-form',
      'multi-select-provider',
    ]);

    const formSnippet = multiSelectPatternDoc.snippets.find(
      (snippet) => snippet.id === 'multi-select-form',
    );
    const providerSnippet = multiSelectPatternDoc.snippets.find(
      (snippet) => snippet.id === 'multi-select-provider',
    );

    expect(formSnippet?.language).toBe('ts');
    expect(providerSnippet?.language).toBe('ts');
    expect(formSnippet?.code).toContain("from '@vitral/patterns'");
    expect(formSnippet?.code).toContain('VitralMultiSelect');
    expect(formSnippet?.code).toContain('ReactiveFormsModule');
    expect(formSnippet?.code).toContain('FormControl');
    expect(formSnippet?.code).toContain('[formControl]="portsControl"');
    expect(formSnippet?.code).toContain('bindLabel="name"');
    expect(formSnippet?.code).toContain('bindValue="id"');
    expect(formSnippet?.code).toContain('ariaLabel=');
    expect(formSnippet?.code).toContain('@vitral/patterns/styles.css');

    expect(providerSnippet?.code).toContain('provideVitralI18n');
    expect(providerSnippet?.code).toContain("from '@vitral/patterns/i18n'");
    expect(providerSnippet?.code).toContain('overrides');

    const multiSelectKeys = Object.keys(VITRAL_DEFAULT_DICTIONARIES.es).filter((key) =>
      key.startsWith('vitral.multiSelect.'),
    );
    expect(multiSelectKeys.length).toBe(5);

    for (const key of multiSelectKeys) {
      expect(providerSnippet?.code).toContain(key);
    }
  });

  it('no referencia la implementación de backoffice ni APIs inexistentes', () => {
    for (const snippet of multiSelectPatternDoc.snippets) {
      expect(snippet.code).not.toContain('ui-multi-select');
      expect(snippet.code).not.toContain('TEXT.');
      expect(snippet.code).not.toContain('@vitral/patterns/multi-select');
      expect(snippet.code).not.toMatch(/\bany\b/);
      expect(snippet.code).not.toContain('[options]');
      expect(snippet.code).not.toContain('[bindLabel]');
      expect(snippet.code).not.toContain('[bindValue]');
    }
  });
});
