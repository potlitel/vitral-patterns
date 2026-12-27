import { ENVIRONMENT_INITIALIZER, inject, type Provider } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  VITRAL_I18N_LOCALE_WRITER,
  provideVitralI18n,
  resolveVitralDictionaries,
  type VitralI18nConfig,
  type VitralI18nLocaleWriter,
  type VitralLocale,
} from '@vitral/patterns/i18n';

import {
  VITRAL_NGX_TRANSLATE_BRIDGE_CONFIG,
  VitralNgxTranslateBridge,
} from './vitral-ngx-translate.bridge';

export function provideVitralI18nWithNgxTranslate(config: VitralI18nConfig = {}): Provider[] {
  return [
    ...provideVitralI18n(config),
    {
      provide: VITRAL_NGX_TRANSLATE_BRIDGE_CONFIG,
      useValue: {
        dictionaries: resolveVitralDictionaries(config.overrides),
        fallbackLocale: config.fallbackLocale ?? 'en',
      },
    },
    {
      provide: VITRAL_I18N_LOCALE_WRITER,
      useFactory: (translate: TranslateService): VitralI18nLocaleWriter => ({
        write: (locale: VitralLocale) => {
          translate.use(locale);
        },
      }),
      deps: [TranslateService],
    },
    VitralNgxTranslateBridge,
    {
      provide: ENVIRONMENT_INITIALIZER,
      multi: true,
      useValue: () => {
        inject(VitralNgxTranslateBridge);
      },
    },
  ];
}
