import { InjectionToken } from '@angular/core';

import type { VitralDictionary, VitralLocale } from './vitral-i18n.types';

export interface VitralI18nResolvedConfig {
  readonly defaultLocale: VitralLocale;
  readonly fallbackLocale: VitralLocale;
  readonly dictionaries: Readonly<Record<VitralLocale, Readonly<VitralDictionary>>>;
}

export interface VitralI18nLocaleWriter {
  write(locale: VitralLocale): void;
}

export const VITRAL_I18N_CONFIG = new InjectionToken<VitralI18nResolvedConfig>(
  'VITRAL_I18N_CONFIG',
);

export const VITRAL_I18N_LOCALE_WRITER = new InjectionToken<VitralI18nLocaleWriter>(
  'VITRAL_I18N_LOCALE_WRITER',
);
