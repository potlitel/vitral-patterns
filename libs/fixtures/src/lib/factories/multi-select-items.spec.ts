import { createMultiSelectItems, type MultiSelectItem } from './multi-select-items';

const LEGACY_GENERIC_PATTERN = /^(Opción|Sede|Equipo|Servicio|Elemento)\s+\d{3}$/;
const PORT_LABEL_PATTERN =
  /^(Puerto de .+|Terminal (Norte|Sur) · .+|Depósito Fiscal · .+|Centro Logístico · .+)$/;

describe('createMultiSelectItems', () => {
  it('produce los mismos datos con la misma semilla y cantidad', () => {
    const first = createMultiSelectItems({ seed: 42, count: 12 });
    const second = createMultiSelectItems({ seed: 42, count: 12 });

    expect(second).toEqual(first);
    expect(second).not.toBe(first);
    expect(second[0]).not.toBe(first[0]);
  });

  it('cambia los labels al cambiar la semilla manteniendo ids estables', () => {
    const first = createMultiSelectItems({ seed: 42, count: 12 });
    const second = createMultiSelectItems({ seed: 43, count: 12 });

    expect(second).not.toEqual(first);
    expect(second).toHaveSize(first.length);
    expect(second.map((item) => item.id)).toEqual(first.map((item) => item.id));
    expect(second.map((item) => item.name)).not.toEqual(first.map((item) => item.name));
  });

  it('genera ids únicos y nombres legibles de puertos y terminales de ejemplo', () => {
    const items = createMultiSelectItems({ seed: 7, count: 50 });
    const ids = new Set(items.map((item) => item.id));
    const names = new Set(items.map((item) => item.name));

    expect(items).toHaveSize(50);
    expect(ids.size).toBe(50);
    expect(names.size).toBe(50);
    expect(items[0].id).toBe('multi-001');
    expect(items[49].id).toBe('multi-050');

    for (const item of items) {
      expect(item.id).toMatch(/^multi-\d{3}$/);
      expect(item.name).toMatch(PORT_LABEL_PATTERN);
      expect(item.name).not.toMatch(LEGACY_GENERIC_PATTERN);
    }
  });

  it('devuelve un arreglo nuevo y mutable por llamada', () => {
    const items = createMultiSelectItems({ seed: 1, count: 2 });
    const original: MultiSelectItem = { ...items[0] };

    expect(Object.isFrozen(items)).toBeFalse();
    items[0].name = 'Nombre cambiado';
    items.push({ id: 'extra', name: 'Extra' });

    expect(items[0].name).toBe('Nombre cambiado');
    expect(items).toHaveSize(3);
    expect(createMultiSelectItems({ seed: 1, count: 2 })[0]).toEqual(original);
  });

  it('soporta cantidad cero y valores por defecto deterministas', () => {
    expect(createMultiSelectItems({ seed: 1, count: 0 })).toEqual([]);
    expect(createMultiSelectItems({ count: -5 })).toEqual([]);
    expect(createMultiSelectItems()).toEqual(createMultiSelectItems());
    expect(createMultiSelectItems()).toHaveSize(6);
  });
});
