import type { VitralDictionary } from '../vitral-i18n.types';

export const VITRAL_MULTI_SELECT_ES = {
  'vitral.multiSelect.placeholder': 'Seleccionar',
  'vitral.multiSelect.selectedCount': '{{count}} seleccionados',
  'vitral.multiSelect.noItems': 'No se encontraron elementos',
  'vitral.multiSelect.removeItem': 'Quitar {{label}}',
  'vitral.multiSelect.listLabel': 'Opciones',
} as const satisfies VitralDictionary;

export const VITRAL_MULTI_SELECT_EN = {
  'vitral.multiSelect.placeholder': 'Select',
  'vitral.multiSelect.selectedCount': '{{count}} selected',
  'vitral.multiSelect.noItems': 'No items found',
  'vitral.multiSelect.removeItem': 'Remove {{label}}',
  'vitral.multiSelect.listLabel': 'Options',
} as const satisfies Record<keyof typeof VITRAL_MULTI_SELECT_ES, string>;
