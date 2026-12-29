import { PORT_SITE_CATALOG } from './port-catalog';
import { createSeededRng } from './prng';

export interface MultiSelectItem {
  id: string;
  name: string;
}

export interface CreateMultiSelectItemsOptions {
  readonly seed?: number;
  readonly count?: number;
}

export const MULTI_SELECT_ITEMS_DEFAULT_SEED = 20260211;
export const MULTI_SELECT_ITEMS_DEFAULT_COUNT = 6;

function shuffledPortNames(seed: number): string[] {
  const rng = createSeededRng(seed);
  const names = PORT_SITE_CATALOG.map((site) => site.name);

  for (let index = names.length - 1; index > 0; index -= 1) {
    const target = Math.floor(rng() * (index + 1));
    const current = names[index];
    names[index] = names[target];
    names[target] = current;
  }

  return names;
}

/**
 * Genera una lista determinista de puertos y terminales de ejemplo para el
 * pattern multi-select. La misma semilla y cantidad producen exactamente los
 * mismos datos e ids estables por índice; devuelve un arreglo nuevo (mutable)
 * en cada llamada.
 */
export function createMultiSelectItems(
  options: CreateMultiSelectItemsOptions = {},
): MultiSelectItem[] {
  const seed = options.seed ?? MULTI_SELECT_ITEMS_DEFAULT_SEED;
  const requestedCount = options.count ?? MULTI_SELECT_ITEMS_DEFAULT_COUNT;
  const count = Math.max(0, Math.floor(requestedCount));
  const names = shuffledPortNames(seed);
  const catalogSize = names.length;
  const items: MultiSelectItem[] = [];

  for (let index = 0; index < count; index += 1) {
    const number = String(index + 1).padStart(3, '0');
    const baseName = names[index % catalogSize];
    const cycle = Math.floor(index / catalogSize);
    const name = cycle === 0 ? baseName : `${baseName} ${cycle + 1}`;

    items.push({
      id: `multi-${number}`,
      name,
    });
  }

  return items;
}
