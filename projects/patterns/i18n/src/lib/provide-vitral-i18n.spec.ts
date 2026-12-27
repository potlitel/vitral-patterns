import { Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { VITRAL_DEFAULT_DICTIONARIES } from './dictionaries/vitral-dictionaries';
import { provideVitralI18n, provideVitralI18nTesting } from './provide-vitral-i18n';
import { VitralI18nService } from './vitral-i18n.service';

describe('provideVitralI18n', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('hace merge parcial de sobrescrituras sin mutar los diccionarios base ni el otro locale', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18n({
        overrides: {
          es: {
            'vitral.common.close': 'Cerrar ventana',
            'vitral.common.customAction': 'Acción nueva',
          },
        },
      }),
    });

    const service = TestBed.inject(VitralI18nService);

    expect(service.t('vitral.common.close')).toBe('Cerrar ventana');
    expect(service.t('vitral.common.customAction')).toBe('Acción nueva');
    expect(service.t('vitral.common.search')).toBe('Buscar');

    service.setLocale('en');
    expect(service.t('vitral.common.close')).toBe('Close');
    expect(service.t('vitral.common.customAction')).toBe('vitral.common.customAction');

    expect(VITRAL_DEFAULT_DICTIONARIES.es['vitral.common.close']).toBe('Cerrar');
    expect(VITRAL_DEFAULT_DICTIONARIES.es['vitral.common.customAction']).toBeUndefined();
    expect(VITRAL_DEFAULT_DICTIONARIES.en['vitral.common.close']).toBe('Close');
  });

  it('aísla las sobrescrituras entre dos inyectores distintos', () => {
    const injectorA = Injector.create({
      providers: provideVitralI18n({
        overrides: { es: { 'vitral.common.close': 'Cerrar A' } },
      }),
    });
    const injectorB = Injector.create({
      providers: provideVitralI18n({
        overrides: { es: { 'vitral.common.close': 'Cerrar B' } },
      }),
    });

    const serviceA = injectorA.get(VitralI18nService);
    const serviceB = injectorB.get(VitralI18nService);

    expect(serviceA.t('vitral.common.close')).toBe('Cerrar A');
    expect(serviceB.t('vitral.common.close')).toBe('Cerrar B');
    expect(serviceA.t('vitral.common.search')).toBe('Buscar');
    expect(serviceB.t('vitral.common.search')).toBe('Buscar');
  });
});

describe('provideVitralI18nTesting', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('fija el locale y las sobrescrituras sin bootstrap completo', () => {
    TestBed.configureTestingModule({
      providers: provideVitralI18nTesting({
        locale: 'en',
        overrides: { en: { 'vitral.common.search': 'Find' } },
      }),
    });

    const service = TestBed.inject(VitralI18nService);

    expect(service.locale()).toBe('en');
    expect(service.t('vitral.common.search')).toBe('Find');
    expect(service.t('vitral.common.close')).toBe('Close');
  });
});
