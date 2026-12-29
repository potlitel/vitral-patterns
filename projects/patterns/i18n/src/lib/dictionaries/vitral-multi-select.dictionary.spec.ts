import { VITRAL_DEFAULT_DICTIONARIES } from './vitral-dictionaries';
import { VITRAL_LOCALES } from '../vitral-i18n.types';

const MULTI_SELECT_KEYS = [
  'vitral.multiSelect.placeholder',
  'vitral.multiSelect.selectedCount',
  'vitral.multiSelect.noItems',
  'vitral.multiSelect.removeItem',
  'vitral.multiSelect.listLabel',
  'vitral.common.search',
] as const;

describe('Diccionario vitral.multiSelect.*', () => {
  it('expone las claves del pattern en ambos idiomas con valores no vacíos', () => {
    for (const locale of VITRAL_LOCALES) {
      const dictionary = VITRAL_DEFAULT_DICTIONARIES[locale];

      for (const key of MULTI_SELECT_KEYS) {
        expect(key in dictionary).withContext(`${locale}: ${key}`).toBeTrue();
        expect(dictionary[key].trim().length).withContext(`${locale}: ${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('define los valores acordados y la interpolación de contador y quitar', () => {
    expect(VITRAL_DEFAULT_DICTIONARIES.es['vitral.multiSelect.placeholder']).toBe('Seleccionar');
    expect(VITRAL_DEFAULT_DICTIONARIES.en['vitral.multiSelect.placeholder']).toBe('Select');
    expect(VITRAL_DEFAULT_DICTIONARIES.es['vitral.multiSelect.selectedCount']).toBe(
      '{{count}} seleccionados',
    );
    expect(VITRAL_DEFAULT_DICTIONARIES.en['vitral.multiSelect.selectedCount']).toBe(
      '{{count}} selected',
    );
    expect(VITRAL_DEFAULT_DICTIONARIES.es['vitral.multiSelect.noItems']).toBe(
      'No se encontraron elementos',
    );
    expect(VITRAL_DEFAULT_DICTIONARIES.en['vitral.multiSelect.noItems']).toBe('No items found');
    expect(VITRAL_DEFAULT_DICTIONARIES.es['vitral.multiSelect.removeItem']).toBe('Quitar {{label}}');
    expect(VITRAL_DEFAULT_DICTIONARIES.en['vitral.multiSelect.removeItem']).toBe('Remove {{label}}');
    expect(VITRAL_DEFAULT_DICTIONARIES.es['vitral.multiSelect.listLabel']).toBe('Opciones');
    expect(VITRAL_DEFAULT_DICTIONARIES.en['vitral.multiSelect.listLabel']).toBe('Options');
  });
});
