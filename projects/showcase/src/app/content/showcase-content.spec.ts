import { TestBed } from '@angular/core/testing';

import {
  VITRAL_DEFAULT_DICTIONARIES,
  VITRAL_LOCALES,
  VitralI18nService,
  provideVitralI18n,
  type VitralLocale,
} from '@vitral/patterns/i18n';

import { GUIDE_SECTION_IDS, SITE_CONTENT } from './site-content';
import type { CodeSnippet } from './site-content.types';
import { ShowcaseContentService } from './showcase-content.service';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function compareStructure(left: unknown, right: unknown, path: string): string[] {
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right)) {
      return [`${path}: uno de los valores no es un arreglo`];
    }

    if (left.length !== right.length) {
      return [`${path}: longitud distinta (${left.length} vs ${right.length})`];
    }

    return left.flatMap((item, index) =>
      compareStructure(item, right[index], `${path}[${index}]`),
    );
  }

  if (isRecord(left) || isRecord(right)) {
    if (!isRecord(left) || !isRecord(right)) {
      return [`${path}: uno de los valores no es un objeto`];
    }

    const leftKeys = Object.keys(left).sort();
    const rightKeys = Object.keys(right).sort();
    const issues: string[] = [];

    if (JSON.stringify(leftKeys) !== JSON.stringify(rightKeys)) {
      issues.push(`${path}: claves distintas (${leftKeys.join(', ')} vs ${rightKeys.join(', ')})`);
    }

    for (const key of leftKeys) {
      if (Object.prototype.hasOwnProperty.call(right, key)) {
        issues.push(...compareStructure(left[key], right[key], `${path}.${key}`));
      }
    }

    return issues;
  }

  if (typeof left !== typeof right) {
    return [`${path}: tipos distintos (${typeof left} vs ${typeof right})`];
  }

  return [];
}

function collectStrings(value: unknown, bucket: string[] = []): string[] {
  if (typeof value === 'string') {
    bucket.push(value);
    return bucket;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectStrings(item, bucket);
    }
    return bucket;
  }

  if (isRecord(value)) {
    for (const entry of Object.values(value)) {
      collectStrings(entry, bucket);
    }
  }

  return bucket;
}

function collectSnippets(value: unknown, bucket: CodeSnippet[] = []): CodeSnippet[] {
  if (Array.isArray(value)) {
    for (const item of value) {
      collectSnippets(item, bucket);
    }
    return bucket;
  }

  if (isRecord(value)) {
    if (
      typeof value['id'] === 'string' &&
      typeof value['language'] === 'string' &&
      typeof value['code'] === 'string'
    ) {
      bucket.push(value as unknown as CodeSnippet);
      return bucket;
    }

    for (const entry of Object.values(value)) {
      collectSnippets(entry, bucket);
    }
  }

  return bucket;
}

describe('Contenido bilingüe del showcase', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n(),
    });
  });

  it('tiene exactamente la misma estructura en es y en', () => {
    expect(compareStructure(SITE_CONTENT.es, SITE_CONTENT.en, 'SiteContent')).toEqual([]);
  });

  it('tiene las mismas secciones de guía en ambos idiomas', () => {
    for (const locale of VITRAL_LOCALES) {
      expect(Object.keys(SITE_CONTENT[locale].pages.guide.sections).sort()).toEqual(
        [...GUIDE_SECTION_IDS].sort(),
      );

      for (const sectionId of GUIDE_SECTION_IDS) {
        const section = SITE_CONTENT[locale].pages.guide.sections[sectionId];
        expect(section.id).toBe(sectionId);
        expect(section.paragraphs.length).toBeGreaterThan(0);
        expect(section.snippets.length).toBeGreaterThan(0);
      }
    }
  });

  it('no contiene textos vacíos en ninguno de los dos idiomas', () => {
    for (const locale of VITRAL_LOCALES) {
      for (const text of collectStrings(SITE_CONTENT[locale])) {
        expect(text.trim().length).withContext(`texto vacío en ${locale}`).toBeGreaterThan(0);
      }
    }
  });

  it('mantiene el mismo código en los snippets de ambos idiomas', () => {
    const esSnippets = collectSnippets(SITE_CONTENT.es);
    const enSnippets = collectSnippets(SITE_CONTENT.en);

    expect(esSnippets.map((snippet) => snippet.id)).toEqual(
      enSnippets.map((snippet) => snippet.id),
    );

    for (let index = 0; index < esSnippets.length; index += 1) {
      expect(enSnippets[index].language).toBe(esSnippets[index].language);
      expect(enSnippets[index].code).toBe(esSnippets[index].code);
    }
  });

  it('no agrega claves ni textos del showcase a los diccionarios publicados de la librería', () => {
    const showcaseStrings = new Set([
      ...collectStrings(SITE_CONTENT.es),
      ...collectStrings(SITE_CONTENT.en),
    ]);

    for (const locale of VITRAL_LOCALES) {
      const dictionary = VITRAL_DEFAULT_DICTIONARIES[locale];
      const entries = Object.entries(dictionary);

      expect(entries.length).toBeGreaterThan(0);

      for (const [key, value] of entries) {
        expect(key).toMatch(/^vitral\./);
        expect(key.toLowerCase()).not.toContain('showcase');
        expect(showcaseStrings.has(key)).toBeFalse();
        expect(showcaseStrings.has(value)).toBeFalse();
      }
    }
  });

  it('computa el contenido según el locale activo de VitralI18nService', () => {
    const i18n = TestBed.inject(VitralI18nService);
    const service = TestBed.inject(ShowcaseContentService);

    expect(service.content().pages.home.title).toBe(SITE_CONTENT.es.pages.home.title);
    expect(service.locale()).toBe('es');

    i18n.setLocale('en');

    expect(service.locale()).toBe('en');
    expect(service.content().pages.home.title).toBe(SITE_CONTENT.en.pages.home.title);
    expect(service.localize({ es: 'Hola', en: 'Hello' })).toBe('Hello');
    expect(service.interpolate('{{count}} elementos', { count: 3 })).toBe('3 elementos');
  });

  it('expone el mismo contenido para cada VitralLocale', () => {
    const locales: readonly VitralLocale[] = VITRAL_LOCALES;

    for (const locale of locales) {
      expect(SITE_CONTENT[locale]).toBeDefined();
    }
  });
});
