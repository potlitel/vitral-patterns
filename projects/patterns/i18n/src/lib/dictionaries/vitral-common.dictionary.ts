import type { VitralDictionary } from '../vitral-i18n.types';

export const VITRAL_COMMON_ES = {
  'vitral.common.loading': 'Cargando…',
  'vitral.common.clear': 'Limpiar',
  'vitral.common.close': 'Cerrar',
  'vitral.common.search': 'Buscar',
  'vitral.common.noResults': 'Sin resultados',
} as const satisfies VitralDictionary;

export const VITRAL_COMMON_EN = {
  'vitral.common.loading': 'Loading…',
  'vitral.common.clear': 'Clear',
  'vitral.common.close': 'Close',
  'vitral.common.search': 'Search',
  'vitral.common.noResults': 'No results',
} as const satisfies Record<keyof typeof VITRAL_COMMON_ES, string>;
