/**
 * Texto bilingüe de un escenario. El consumidor elige el campo según su locale.
 */
export interface FixtureText {
  readonly es: string;
  readonly en: string;
}

/**
 * Escenario de un pattern: metadatos estables y un payload tipado.
 */
export interface VitralScenario<TData> {
  readonly id: string;
  readonly title: FixtureText;
  readonly description: FixtureText;
  readonly data: TData;
}

/**
 * Colección enumerable de escenarios de un mismo pattern.
 */
export type VitralScenarioCollection<TData> = readonly VitralScenario<TData>[];
