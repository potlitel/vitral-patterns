import type { VitralScenarioCollection } from '../contracts/scenario';
import { deepFreeze } from '../contracts/deep-freeze';
import { createDemoItems, type DemoItem } from '../factories/demo-items';

export type DemoScenarioState = 'ready' | 'loading' | 'error';

export interface DemoScenarioData {
  readonly state: DemoScenarioState;
  readonly items: readonly DemoItem[];
}

/**
 * Colección inicial de escenarios demo con los cinco estados estándar.
 * Está congelada en profundidad; para datos mutables usar `createDemoItems`.
 */
export const demoScenarios: VitralScenarioCollection<DemoScenarioData> = deepFreeze<
  VitralScenarioCollection<DemoScenarioData>
>([
  {
    id: 'basic',
    title: { es: 'Básico', en: 'Basic' },
    description: {
      es: 'Seis sitios portuarios de ejemplo en estado listo.',
      en: 'Six sample port sites in a ready state.',
    },
    data: {
      state: 'ready',
      items: createDemoItems({ seed: 11, count: 6 }),
    },
  },
  {
    id: 'empty',
    title: { es: 'Vacío', en: 'Empty' },
    description: {
      es: 'Lista sin sitios portuarios para representar el estado vacío.',
      en: 'List without port sites to represent the empty state.',
    },
    data: {
      state: 'ready',
      items: createDemoItems({ seed: 17, count: 0 }),
    },
  },
  {
    id: 'loading',
    title: { es: 'Cargando', en: 'Loading' },
    description: {
      es: 'Estado de carga sin sitios portuarios disponibles.',
      en: 'Loading state with no port sites available.',
    },
    data: {
      state: 'loading',
      items: createDemoItems({ seed: 19, count: 0 }),
    },
  },
  {
    id: 'error',
    title: { es: 'Error', en: 'Error' },
    description: {
      es: 'Estado de error sin sitios portuarios disponibles.',
      en: 'Error state with no port sites available.',
    },
    data: {
      state: 'error',
      items: createDemoItems({ seed: 23, count: 0 }),
    },
  },
  {
    id: 'many-items',
    title: { es: 'Muchos ítems', en: 'Many items' },
    description: {
      es: 'Lista con cincuenta sitios portuarios de ejemplo en estado listo.',
      en: 'List with fifty sample port sites in a ready state.',
    },
    data: {
      state: 'ready',
      items: createDemoItems({ seed: 29, count: 50 }),
    },
  },
]);
