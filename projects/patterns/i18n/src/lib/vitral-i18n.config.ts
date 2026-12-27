import type { VitralI18nConfig, VitralLocale } from './vitral-i18n.types';
import { resolveVitralDictionaries } from './dictionaries/vitral-dictionaries';
import type { VitralI18nResolvedConfig } from './vitral-i18n.tokens';

export const VITRAL_DEFAULT_LOCALE: VitralLocale = 'es';
export const VITRAL_DEFAULT_FALLBACK_LOCALE: VitralLocale = 'en';

export function createVitralI18nResolvedConfig(
  config: VitralI18nConfig = {},
): VitralI18nResolvedConfig {
  return Object.freeze({
    defaultLocale: config.defaultLocale ?? VITRAL_DEFAULT_LOCALE,
    fallbackLocale: config.fallbackLocale ?? VITRAL_DEFAULT_FALLBACK_LOCALE,
    dictionaries: resolveVitralDictionaries(config.overrides),
  });
}
