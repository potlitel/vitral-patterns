import { createDemoItems, type DemoItem } from './demo-items';

describe('createDemoItems', () => {
  it('produce los mismos datos con la misma semilla y cantidad', () => {
    const first = createDemoItems({ seed: 42, count: 12 });
    const second = createDemoItems({ seed: 42, count: 12 });

    expect(second).toEqual(first);
    expect(second).not.toBe(first);
  });

  it('cambia el contenido al cambiar la semilla manteniendo la estructura', () => {
    const first = createDemoItems({ seed: 42, count: 12 });
    const second = createDemoItems({ seed: 43, count: 12 });

    expect(second).not.toEqual(first);
    expect(second).toHaveSize(first.length);
    expect(second.map((item) => item.id)).toEqual(first.map((item) => item.id));
    expect(second.map((item) => item.name)).toEqual(first.map((item) => item.name));
  });

  it('genera ids únicos y sitios portuarios de ejemplo con índice estable', () => {
    const items = createDemoItems({ seed: 7, count: 50 });
    const ids = new Set(items.map((item) => item.id));
    const names = new Set(items.map((item) => item.name));

    expect(items).toHaveSize(50);
    expect(ids.size).toBe(50);
    expect(names.size).toBe(50);
    expect(items[0].id).toBe('demo-001');
    expect(items[0].name).toBe('Puerto de Buenos Aires');
    expect(items[49].id).toBe('demo-050');
    for (const item of items) {
      expect(item.name).not.toMatch(/^Elemento \d{3}$/);
      expect(item.category).toMatch(/^(Granos|Contenedores|Cargas generales)$/);
      expect(['active', 'inactive', 'pending']).toContain(item.status);
    }
  });

  it('devuelve un arreglo nuevo y mutable por llamada', () => {
    const items = createDemoItems({ seed: 1, count: 2 });
    const original: DemoItem = { ...items[0] };

    expect(Object.isFrozen(items)).toBeFalse();
    items[0].name = 'Nombre cambiado';

    expect(items[0].name).toBe('Nombre cambiado');
    expect(createDemoItems({ seed: 1, count: 2 })[0]).toEqual(original);
  });

  it('soporta cantidad cero y valores por defecto deterministas', () => {
    expect(createDemoItems({ seed: 1, count: 0 })).toEqual([]);
    expect(createDemoItems()).toEqual(createDemoItems());
    expect(createDemoItems()).toHaveSize(6);
  });
});
