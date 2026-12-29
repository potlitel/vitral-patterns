import type { FixtureText, VitralScenario } from '../contracts/scenario';
import { createMultiSelectItems } from '../factories/multi-select-items';
import {
  multiSelectScenarios,
  type MultiSelectScenarioData,
} from './multi-select-scenarios';

interface MutableScenario {
  id: string;
  title: { es: string; en: string };
  description: { es: string; en: string };
  data: { items: { id: string; name: string }[]; selectedValues: string[] };
}

describe('multiSelectScenarios', () => {
  it('expone exactamente los cuatro ids esperados en orden', () => {
    const scenarios: readonly VitralScenario<MultiSelectScenarioData>[] =
      multiSelectScenarios;

    expect(scenarios.map((scenario) => scenario.id)).toEqual([
      'basic',
      'empty',
      'many-items',
      'preselected',
    ]);
  });

  it('completa títulos y descripciones no vacíos en español e inglés', () => {
    for (const scenario of multiSelectScenarios) {
      const texts: FixtureText[] = [scenario.title, scenario.description];

      for (const text of texts) {
        expect(text.es.trim().length).withContext(scenario.id).toBeGreaterThan(0);
        expect(text.en.trim().length).withContext(scenario.id).toBeGreaterThan(0);
      }
    }
  });

  it('respeta cantidades y consistencia de selectedValues', () => {
    const byId = new Map(multiSelectScenarios.map((scenario) => [scenario.id, scenario]));

    expect(byId.get('basic')?.data.items).toHaveSize(6);
    expect(byId.get('empty')?.data.items).toEqual([]);
    expect(byId.get('many-items')?.data.items).toHaveSize(50);
    expect(byId.get('preselected')?.data.items).toHaveSize(6);

    for (const id of ['basic', 'empty', 'many-items'] as const) {
      expect(byId.get(id)?.data.selectedValues).toEqual([]);
    }

    const preselected = byId.get('preselected');
    expect(preselected?.data.selectedValues.length).toBeGreaterThanOrEqual(2);
    expect(preselected?.data.selectedValues).toEqual(
      preselected?.data.items.slice(0, 2).map((item) => item.id),
    );

    for (const scenario of multiSelectScenarios) {
      const itemIds = new Set(scenario.data.items.map((item) => item.id));
      expect(itemIds.size).toBe(scenario.data.items.length);
      for (const selected of scenario.data.selectedValues) {
        expect(itemIds.has(selected)).withContext(scenario.id).toBeTrue();
      }
    }
  });

  it('es determinista respecto de la factory sembrada', () => {
    const byId = new Map(multiSelectScenarios.map((scenario) => [scenario.id, scenario]));

    expect(byId.get('basic')?.data.items).toEqual(
      createMultiSelectItems({ seed: 31, count: 6 }),
    );
    expect(byId.get('empty')?.data.items).toEqual(
      createMultiSelectItems({ seed: 33, count: 0 }),
    );
    expect(byId.get('many-items')?.data.items).toEqual(
      createMultiSelectItems({ seed: 37, count: 50 }),
    );
    expect(byId.get('preselected')?.data.items).toEqual(
      createMultiSelectItems({ seed: 41, count: 6 }),
    );
  });

  it('está congelada en profundidad y conserva los datos ante mutaciones', () => {
    expect(Object.isFrozen(multiSelectScenarios)).toBeTrue();

    for (const scenario of multiSelectScenarios) {
      expect(Object.isFrozen(scenario)).toBeTrue();
      expect(Object.isFrozen(scenario.title)).toBeTrue();
      expect(Object.isFrozen(scenario.description)).toBeTrue();
      expect(Object.isFrozen(scenario.data)).toBeTrue();
      expect(Object.isFrozen(scenario.data.items)).toBeTrue();
      expect(Object.isFrozen(scenario.data.selectedValues)).toBeTrue();
      for (const item of scenario.data.items) {
        expect(Object.isFrozen(item)).toBeTrue();
      }
    }

    const snapshot = JSON.stringify(multiSelectScenarios);
    const mutable = multiSelectScenarios as unknown as readonly MutableScenario[];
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
    expect(() => {
      basic.data.selectedValues.push('mutado');
    }).toThrow();

    expect(JSON.stringify(multiSelectScenarios)).toBe(snapshot);
    expect(basic.data.items[0].name).not.toBe('Nombre mutado');
  });

  it('usa datos sintéticos legibles sin red ni aleatoriedad no sembrada', () => {
    const fetchSpy = spyOn(window, 'fetch');
    const randomSpy = spyOn(Math, 'random');
    const legacyGenericPattern = /^(Opción|Sede|Equipo|Servicio|Elemento)\s+\d{3}$/;

    for (const scenario of multiSelectScenarios) {
      const names = new Set<string>();

      for (const item of scenario.data.items) {
        expect(item.id).toMatch(/^multi-\d{3}$/);
        expect(item.name.trim().length).toBeGreaterThan(0);
        expect(item.name).not.toMatch(legacyGenericPattern);
        expect(names.has(item.name)).withContext(scenario.id).toBeFalse();
        names.add(item.name);
      }
    }

    expect(JSON.stringify(multiSelectScenarios)).not.toMatch(/https?:\/\//);
    expect(createMultiSelectItems({ seed: 99, count: 4 })).toHaveSize(4);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(randomSpy).not.toHaveBeenCalled();
  });
});
