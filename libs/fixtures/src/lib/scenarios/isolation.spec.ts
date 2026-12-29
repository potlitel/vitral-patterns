import { demoScenarios } from './demo-scenarios';

interface MutableScenario {
  id: string;
  title: { es: string; en: string };
  description: { es: string; en: string };
  data: { state: string; items: { id: string; name: string }[] };
}

describe('aislamiento de demoScenarios', () => {
  it('está congelada en profundidad en todos sus niveles', () => {
    expect(Object.isFrozen(demoScenarios)).toBeTrue();

    for (const scenario of demoScenarios) {
      expect(Object.isFrozen(scenario)).toBeTrue();
      expect(Object.isFrozen(scenario.title)).toBeTrue();
      expect(Object.isFrozen(scenario.description)).toBeTrue();
      expect(Object.isFrozen(scenario.data)).toBeTrue();
      expect(Object.isFrozen(scenario.data.items)).toBeTrue();
      for (const item of scenario.data.items) {
        expect(Object.isFrozen(item)).toBeTrue();
      }
    }
  });

  it('mantiene los datos originales tras intentar mutar el payload', () => {
    const snapshot = JSON.parse(JSON.stringify(demoScenarios)) as unknown;
    const mutable = demoScenarios as unknown as readonly MutableScenario[];
    const basic = mutable[0];

    expect(() => {
      basic.title.es = 'Título mutado';
    }).toThrow();
    expect(() => {
      basic.data.items.push({ id: 'mutado', name: 'Mutado' });
    }).toThrow();
    expect(() => {
      basic.data.items[0].name = 'Nombre mutado';
    }).toThrow();

    expect(demoScenarios[0].title.es).toBe('Básico');
    expect(demoScenarios[0].data.items[0].name).toBe('Puerto de Buenos Aires');
    expect(JSON.parse(JSON.stringify(demoScenarios))).toEqual(snapshot);
  });
});
