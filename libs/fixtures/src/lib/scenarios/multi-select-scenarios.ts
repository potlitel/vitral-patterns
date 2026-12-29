import type { VitralScenarioCollection } from '../contracts/scenario';
import { deepFreeze } from '../contracts/deep-freeze';
import {
  createMultiSelectItems,
  type MultiSelectItem,
} from '../factories/multi-select-items';

export interface MultiSelectScenarioData {
  readonly items: readonly MultiSelectItem[];
  readonly selectedValues: readonly string[];
}

const BASIC_ITEMS = createMultiSelectItems({ seed: 31, count: 6 });
const EMPTY_ITEMS = createMultiSelectItems({ seed: 33, count: 0 });
const MANY_ITEMS = createMultiSelectItems({ seed: 37, count: 50 });
const PRESELECTED_ITEMS = createMultiSelectItems({ seed: 41, count: 6 });
const PRESELECTED_VALUES = PRESELECTED_ITEMS.slice(0, 2).map((item) => item.id);

/**
 * Colección compartida de escenarios del pattern multi-select.
 * Está congelada en profundidad; para datos mutables usar `createMultiSelectItems`.
 */
export const multiSelectScenarios: VitralScenarioCollection<MultiSelectScenarioData> =
  deepFreeze<VitralScenarioCollection<MultiSelectScenarioData>>([
    {
      id: 'basic',
      title: { es: 'Básico', en: 'Basic' },
      description: {
        es: 'Seis puertos y terminales de ejemplo listos para seleccionar.',
        en: 'Six sample ports and terminals ready to select.',
      },
      data: {
        items: BASIC_ITEMS,
        selectedValues: [],
      },
    },
    {
      id: 'empty',
      title: { es: 'Vacío', en: 'Empty' },
      description: {
        es: 'Lista sin puertos ni terminales para representar el estado vacío.',
        en: 'List without ports or terminals to represent the empty state.',
      },
      data: {
        items: EMPTY_ITEMS,
        selectedValues: [],
      },
    },
    {
      id: 'many-items',
      title: { es: 'Muchos ítems', en: 'Many items' },
      description: {
        es: 'Catálogo de cincuenta puertos y terminales para probar búsqueda y desplazamiento.',
        en: 'Catalog of fifty ports and terminals to test search and scrolling.',
      },
      data: {
        items: MANY_ITEMS,
        selectedValues: [],
      },
    },
    {
      id: 'preselected',
      title: { es: 'Preseleccionado', en: 'Preselected' },
      description: {
        es: 'Seis opciones con los dos primeros puertos ya seleccionados.',
        en: 'Six options with the first two ports already selected.',
      },
      data: {
        items: PRESELECTED_ITEMS,
        selectedValues: PRESELECTED_VALUES,
      },
    },
  ]);
