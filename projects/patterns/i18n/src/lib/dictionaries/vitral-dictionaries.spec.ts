import { VITRAL_DEFAULT_DICTIONARIES } from './vitral-dictionaries';
import { VITRAL_LOCALES } from '../vitral-i18n.types';

describe('VITRAL_DEFAULT_DICTIONARIES', () => {
  it('tiene exactamente las mismas claves en es y en', () => {
    const esKeys = Object.keys(VITRAL_DEFAULT_DICTIONARIES.es).sort();
    const enKeys = Object.keys(VITRAL_DEFAULT_DICTIONARIES.en).sort();

    expect(esKeys.length).toBeGreaterThan(0);
    expect(enKeys).toEqual(esKeys);
    expect(Object.keys(VITRAL_DEFAULT_DICTIONARIES).sort()).toEqual([...VITRAL_LOCALES].sort());
  });

  it('usa claves namespaced vitral.* con valores no vacíos en ambos idiomas', () => {
    for (const locale of VITRAL_LOCALES) {
      const entries = Object.entries(VITRAL_DEFAULT_DICTIONARIES[locale]);

      expect(entries.length).toBeGreaterThan(0);

      for (const [key, value] of entries) {
        expect(key).toMatch(/^vitral\.[a-z][a-zA-Z0-9]*\.[a-zA-Z0-9]+$/);
        expect(value.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('incluye el namespace inicial vitral.common.*', () => {
    const commonKeys = Object.keys(VITRAL_DEFAULT_DICTIONARIES.es).filter((key) =>
      key.startsWith('vitral.common.'),
    );

    expect(commonKeys).toContain('vitral.common.loading');
    expect(commonKeys).toContain('vitral.common.clear');
    expect(commonKeys).toContain('vitral.common.close');
    expect(commonKeys).toContain('vitral.common.search');
    expect(commonKeys).toContain('vitral.common.noResults');
  });
});
