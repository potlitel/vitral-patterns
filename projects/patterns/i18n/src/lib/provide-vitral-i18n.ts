import type { Provider } from '@angular/core';

import { createVitralI18nResolvedConfig } from './vitral-i18n.config';
import { VitralI18nService } from './vitral-i18n.service';
import { VITRAL_I18N_CONFIG } from './vitral-i18n.tokens';
import type { VitralI18nConfig, VitralI18nTestingConfig } from './vitral-i18n.types';

export function provideVitralI18n(config: VitralI18nConfig = {}): Provider[] {
  return [
    {
      provide: VITRAL_I18N_CONFIG,
      useValue: createVitralI18nResolvedConfig(config),
    },
    VitralI18nService,
  ];
}

export function provideVitralI18nTesting(config: VitralI18nTestingConfig = {}): Provider[] {
  return provideVitralI18n({
    defaultLocale: config.locale,
    overrides: config.overrides,
  });
}
