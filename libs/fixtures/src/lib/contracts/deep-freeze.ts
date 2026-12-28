/**
 * Congela en profundidad un valor para que mutaciones posteriores del consumidor
 * no contaminen lecturas compartidas. Uso interno de @vitral/fixtures.
 */
export function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
    Object.freeze(value);
  }
  return value;
}
