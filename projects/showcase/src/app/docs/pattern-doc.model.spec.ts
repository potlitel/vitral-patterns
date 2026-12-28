import { TestBed } from '@angular/core/testing';

import {
  VITRAL_PATTERN_DOCS,
  validatePatternDoc,
  validatePatternDocs,
} from './pattern-doc.registry';
import type { PatternDoc } from './pattern-doc.model';
import { createSamplePatternDoc } from '../testing/pattern-doc.fixture';

describe('Contrato de PatternDoc y registro', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('provee un registro vacío por defecto', () => {
    TestBed.configureTestingModule({});

    expect(TestBed.inject(VITRAL_PATTERN_DOCS)).toEqual([]);
  });

  it('acepta un documento de ejemplo válido', () => {
    const doc = createSamplePatternDoc();

    expect(validatePatternDoc(doc)).toEqual([]);
    expect(validatePatternDocs([doc])).toEqual([]);
  });

  it('valida el registro inyectado con múltiples patterns válidos', () => {
    const docs = [
      createSamplePatternDoc(),
      createSamplePatternDoc({ id: 'otro-pattern' }),
    ];

    TestBed.configureTestingModule({
      providers: [{ provide: VITRAL_PATTERN_DOCS, useValue: docs }],
    });

    expect(validatePatternDocs(TestBed.inject(VITRAL_PATTERN_DOCS))).toEqual([]);
  });

  it('rechaza ids que no son kebab-case y ids duplicados', () => {
    const invalidId = createSamplePatternDoc({ id: 'Demo_Pattern' });
    const duplicateDocs = [
      createSamplePatternDoc(),
      createSamplePatternDoc({ id: 'demo-pattern' }),
    ];

    expect(validatePatternDoc(invalidId)).toContain('id debe ser un slug kebab-case');
    expect(validatePatternDocs(duplicateDocs).some((issue) => issue.includes('duplicado'))).toBeTrue();
  });

  it('rechaza campos bilingües vacíos y arreglos requeridos ausentes', () => {
    const invalidDoc: PatternDoc = {
      ...createSamplePatternDoc(),
      title: { es: 'Título', en: '   ' },
      description: { es: '', en: 'Description' },
      scenarios: [],
      controls: [],
      snippets: [],
    };
    const issues = validatePatternDoc(invalidDoc);

    expect(issues).toContain('title debe tener textos es/en no vacíos');
    expect(issues).toContain('description debe tener textos es/en no vacíos');
    expect(issues).toContain('scenarios debe incluir al menos un escenario');
    expect(issues).toContain('snippets debe incluir al menos un snippet');
  });

  it('rechaza controles duplicados y select con default fuera de las opciones', () => {
    const doc = createSamplePatternDoc({
      controls: [
        {
          key: 'mode',
          label: { es: 'Modo', en: 'Mode' },
          type: 'select',
          defaultValue: 'missing',
          options: [{ value: 'all', label: { es: 'Todos', en: 'All' } }],
        },
        {
          key: 'mode',
          label: { es: 'Otro', en: 'Other' },
          type: 'boolean',
          defaultValue: false,
        },
      ],
    });
    const issues = validatePatternDoc(doc);

    expect(issues).toContain('controls[0].defaultValue debe ser una de las opciones');
    expect(issues).toContain('controls[1].key está duplicado');
  });

  it('rechaza snippets duplicados o con código vacío', () => {
    const doc = createSamplePatternDoc({
      snippets: [
        { id: 'sample-usage', language: 'ts', code: 'const a = 1;' },
        { id: 'sample-usage', language: 'ts', code: '   ' },
      ],
    });
    const issues = validatePatternDoc(doc);

    expect(issues).toContain('snippets[1].id está duplicado');
    expect(issues).toContain('snippets[1].code no puede estar vacío');
  });

  it('rechaza escenarios con ids inválidos o duplicados', () => {
    const doc = createSamplePatternDoc({
      scenarios: [
        {
          id: 'Basic',
          title: { es: 'Básico', en: 'Basic' },
          description: { es: 'Uno', en: 'One' },
          data: {},
        },
        {
          id: 'basic',
          title: { es: 'Básico', en: 'Basic' },
          description: { es: 'Dos', en: 'Two' },
          data: {},
        },
        {
          id: 'basic',
          title: { es: '', en: 'Empty' },
          description: { es: 'Tres', en: 'Three' },
          data: {},
        },
      ],
    });
    const issues = validatePatternDoc(doc);

    expect(issues).toContain('scenarios[0].id debe ser un slug kebab-case');
    expect(issues).toContain('scenarios[2].id está duplicado');
    expect(issues).toContain('scenarios[2].title debe tener textos es/en no vacíos');
  });
});
