import { EnvironmentInjector, createEnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import {
  VitralI18nService,
  type VitralI18nConfig,
} from '@vitral/patterns/i18n';

import { provideVitralI18nWithNgxTranslate } from './provide-vitral-i18n-with-ngx-translate';

describe('provideVitralI18nWithNgxTranslate', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function setup(config?: VitralI18nConfig) {
    TestBed.configureTestingModule({
      providers: [provideTranslateService(), ...provideVitralI18nWithNgxTranslate(config)],
    });

    return {
      translate: TestBed.inject(TranslateService),
      i18n: TestBed.inject(VitralI18nService),
    };
  }

  it('registra los diccionarios es/en y refleja el idioma activo de ngx-translate', () => {
    const { translate, i18n } = setup();

    expect(translate.getLangs()).toEqual(jasmine.arrayContaining(['es', 'en']));

    translate.use('en');
    expect(i18n.locale()).toBe('en');
    expect(i18n.t('vitral.common.search')).toBe('Search');
    expect(translate.instant('vitral.common.search')).toBe('Search');

    translate.use('es');
    expect(i18n.locale()).toBe('es');
    expect(i18n.t('vitral.common.search')).toBe('Buscar');
    expect(translate.instant('vitral.common.search')).toBe('Buscar');
  });

  it('lee el idioma activo de ngx-translate al inicializar el puente', () => {
    TestBed.configureTestingModule({
      providers: [provideTranslateService()],
    });

    const translate = TestBed.inject(TranslateService);
    translate.use('en');

    const bridgeInjector = createEnvironmentInjector(
      provideVitralI18nWithNgxTranslate({ defaultLocale: 'es' }),
      TestBed.inject(EnvironmentInjector),
    );

    const i18n = bridgeInjector.get(VitralI18nService);

    expect(i18n.locale()).toBe('en');
    expect(i18n.t('vitral.common.close')).toBe('Close');

    bridgeInjector.destroy();
  });

  it('propaga un cambio de locale hecho desde Vitral hacia ngx-translate', () => {
    const { translate, i18n } = setup({ defaultLocale: 'es' });

    translate.use('es');
    i18n.setLocale('en');

    expect(translate.currentLang).toBe('en');
    expect(i18n.locale()).toBe('en');
    expect(translate.instant('vitral.common.close')).toBe('Close');
  });

  it('usa el fallbackLocale cuando ngx-translate activa un idioma no soportado', () => {
    const { translate, i18n } = setup({ defaultLocale: 'en', fallbackLocale: 'es' });

    translate.use('fr');

    expect(i18n.locale()).toBe('es');
    expect(i18n.t('vitral.common.close')).toBe('Cerrar');
  });

  it('registra las sobrescrituras en ngx-translate para ambos locales', () => {
    const { translate, i18n } = setup({
      overrides: {
        es: { 'vitral.common.close': 'Cerrar diálogo' },
        en: { 'vitral.common.close': 'Dismiss' },
      },
    });

    translate.use('en');
    expect(translate.instant('vitral.common.close')).toBe('Dismiss');
    expect(i18n.t('vitral.common.close')).toBe('Dismiss');

    translate.use('es');
    expect(translate.instant('vitral.common.close')).toBe('Cerrar diálogo');
    expect(i18n.t('vitral.common.close')).toBe('Cerrar diálogo');
  });
});
