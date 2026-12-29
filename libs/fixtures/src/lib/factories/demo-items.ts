import { PORT_SITE_CATALOG, portSiteAt } from './port-catalog';
import { createSeededRng, pickFrom } from './prng';

export type DemoItemStatus = 'active' | 'inactive' | 'pending';

export interface DemoItem {
  id: string;
  name: string;
  category: string;
  status: DemoItemStatus;
}

export interface CreateDemoItemsOptions {
  readonly seed?: number;
  readonly count?: number;
}

export const DEMO_ITEMS_DEFAULT_SEED = 20260101;
export const DEMO_ITEMS_DEFAULT_COUNT = 6;

const DEMO_CATEGORIES = ['Granos', 'Contenedores', 'Cargas generales'] as const;
const DEMO_STATUSES: readonly DemoItemStatus[] = ['active', 'inactive', 'pending'];

/**
 * Genera una lista determinista de sitios portuarios de ejemplo. La misma
 * semilla y cantidad producen exactamente los mismos datos e ids; devuelve un
 * arreglo nuevo (mutable) en cada llamada.
 */
export function createDemoItems(options: CreateDemoItemsOptions = {}): DemoItem[] {
  const seed = options.seed ?? DEMO_ITEMS_DEFAULT_SEED;
  const requestedCount = options.count ?? DEMO_ITEMS_DEFAULT_COUNT;
  const count = Math.max(0, Math.floor(requestedCount));
  const rng = createSeededRng(seed);
  const items: DemoItem[] = [];

  for (let index = 0; index < count; index += 1) {
    const number = String(index + 1).padStart(3, '0');
    const site = portSiteAt(index);
    const cycle = Math.floor(index / PORT_SITE_CATALOG.length);
    const name = cycle === 0 ? site.name : `${site.name} ${cycle + 1}`;

    items.push({
      id: `demo-${number}`,
      name,
      category: pickFrom(DEMO_CATEGORIES, rng),
      status: pickFrom(DEMO_STATUSES, rng),
    });
  }

  return items;
}
