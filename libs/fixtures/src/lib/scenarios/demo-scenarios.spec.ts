import type {
  FixtureText,
  VitralScenario,
  VitralScenarioCollection,
} from '../contracts/scenario';
import { demoScenarios, type DemoScenarioData } from './demo-scenarios';

describe('demoScenarios', () => {
  it('expone la colección tipada con los cinco ids estándar', () => {
    const collection: VitralScenarioCollection<DemoScenarioData> = demoScenarios;
    const scenarios: readonly VitralScenario<DemoScenarioData>[] = collection;

    expect(scenarios.map((scenario) => scenario.id)).toEqual([
      'basic',
      'empty',
      'loading',
      'error',
      'many-items',
    ]);
    for (const scenario of scenarios) {
      expect(scenario.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('completa títulos y descripciones no vacíos en español e inglés', () => {
    for (const scenario of demoScenarios) {
      const texts: FixtureText[] = [scenario.title, scenario.description];
      for (const text of texts) {
        expect(text.es.trim().length).toBeGreaterThan(0);
        expect(text.en.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('respeta las cantidades y estados de cada escenario', () => {
    const byId = new Map(demoScenarios.map((scenario) => [scenario.id, scenario]));

    expect(byId.get('basic')?.data.state).toBe('ready');
    expect(byId.get('basic')?.data.items).toHaveSize(6);
    expect(byId.get('empty')?.data.state).toBe('ready');
    expect(byId.get('empty')?.data.items).toEqual([]);
    expect(byId.get('loading')?.data.state).toBe('loading');
    expect(byId.get('loading')?.data.items).toEqual([]);
    expect(byId.get('error')?.data.state).toBe('error');
    expect(byId.get('error')?.data.items).toEqual([]);
    expect(byId.get('many-items')?.data.state).toBe('ready');
    expect(byId.get('many-items')?.data.items.length).toBeGreaterThanOrEqual(50);
    expect(byId.get('many-items')?.data.items).toHaveSize(50);
  });
});
