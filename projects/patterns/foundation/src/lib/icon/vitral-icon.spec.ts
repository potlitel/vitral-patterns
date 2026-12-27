import { TestBed } from '@angular/core/testing';

import { VitralIcon } from './vitral-icon';

describe('VitralIcon', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VitralIcon],
    }).compileComponents();
  });

  function createIcon(name: 'check' | 'search' = 'check') {
    const fixture = TestBed.createComponent(VitralIcon);
    fixture.componentRef.setInput('name', name);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    return { fixture, host };
  }

  it('renderiza el icono en modo decorativo por defecto', () => {
    const { host } = createIcon();

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.getAttribute('role')).toBeNull();
    expect(host.getAttribute('aria-label')).toBeNull();
    expect(host.querySelector('svg')).not.toBeNull();
  });

  it('expone nombre accesible cuando recibe una etiqueta', () => {
    const { fixture, host } = createIcon('search');

    fixture.componentRef.setInput('label', 'Buscar');
    fixture.detectChanges();

    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Buscar');
    expect(host.hasAttribute('aria-hidden')).toBeFalse();
    expect(host.querySelector('ng-icon')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('trata una etiqueta vacía como modo decorativo', () => {
    const { fixture, host } = createIcon();

    fixture.componentRef.setInput('label', '   ');
    fixture.detectChanges();

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.getAttribute('role')).toBeNull();
  });

  it('configura los tamaños sm, md y lg', () => {
    const { fixture, host } = createIcon();
    const expectedSizes = {
      sm: '1rem',
      md: '1.25rem',
      lg: '1.5rem',
    } as const;

    for (const [size, expectedSize] of Object.entries(expectedSizes)) {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const ngIcon = host.querySelector('ng-icon') as HTMLElement;
      expect(ngIcon.style.getPropertyValue('--ng-icon__size'))
        .withContext(`tamaño ${size}`)
        .toBe(expectedSize);
    }
  });
});
