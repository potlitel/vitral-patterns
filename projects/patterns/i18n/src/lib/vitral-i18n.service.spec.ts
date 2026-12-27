import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { provideVitralI18n } from './provide-vitral-i18n';
import { VitralI18nService } from './vitral-i18n.service';

@Component({
  selector: 'vitral-i18n-test-host',
  template: `<span>{{ i18n.t('vitral.common.search') }}</span>`,
})
class I18nTestHostComponent {
  readonly i18n = inject(VitralI18nService);
}

describe('VitralI18nService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('resuelve el locale inicial configurado en inglés', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n({ defaultLocale: 'en' }),
    });

    const service = TestBed.inject(VitralI18nService);

    expect(service.locale()).toBe('en');
    expect(service.t('vitral.common.loading')).toBe('Loading…');
  });

  it('actualiza de forma reactiva un componente al cambiar el locale', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n({ defaultLocale: 'es' }),
    });

    const service = TestBed.inject(VitralI18nService);
    const fixture = TestBed.createComponent(I18nTestHostComponent);

    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('Buscar');

    service.setLocale('en');
    fixture.detectChanges();

    expect(service.locale()).toBe('en');
    expect(fixture.nativeElement.textContent.trim()).toBe('Search');
  });

  it('usa el diccionario de respaldo cuando falta una clave en el locale activo', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n({
        defaultLocale: 'es',
        overrides: {
          en: { 'vitral.common.onlyEnglish': 'Only English' },
        },
      }),
    });

    const service = TestBed.inject(VitralI18nService);

    expect(service.t('vitral.common.onlyEnglish')).toBe('Only English');
  });

  it('permite configurar un fallback distinto y lo usa para claves ausentes', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n({
        defaultLocale: 'en',
        fallbackLocale: 'es',
        overrides: {
          es: { 'vitral.common.onlySpanish': 'Solo español' },
        },
      }),
    });

    const service = TestBed.inject(VitralI18nService);

    expect(service.t('vitral.common.onlySpanish')).toBe('Solo español');
  });

  it('devuelve la misma clave sin lanzar error cuando no existe en ningún diccionario', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n(),
    });

    const service = TestBed.inject(VitralI18nService);

    expect(() => service.t('vitral.unknown.missing')).not.toThrow();
    expect(service.t('vitral.unknown.missing')).toBe('vitral.unknown.missing');
  });

  it('interpola marcadores {{param}} y conserva los que no tienen parámetro', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n({
        overrides: {
          es: { 'vitral.common.itemsSelected': '{{count}} de {{total}} seleccionados' },
        },
      }),
    });

    const service = TestBed.inject(VitralI18nService);

    expect(service.t('vitral.common.itemsSelected', { count: 3 })).toBe(
      '3 de {{total}} seleccionados',
    );
    expect(service.t('vitral.common.itemsSelected', { count: 3, total: 5 })).toBe(
      '3 de 5 seleccionados',
    );
  });
});
