export {
  VITRAL_LOCALES,
  type VitralDictionary,
  type VitralI18nConfig,
  type VitralI18nTestingConfig,
  type VitralLocale,
} from './lib/vitral-i18n.types';

export {
  VITRAL_DEFAULT_DICTIONARIES,
  resolveVitralDictionaries,
  type VitralDefaultDictionaries,
  type VitralTranslationKey,
} from './lib/dictionaries/vitral-dictionaries';

export {
  VITRAL_I18N_LOCALE_WRITER,
  type VitralI18nLocaleWriter,
} from './lib/vitral-i18n.tokens';

export { provideVitralI18n, provideVitralI18nTesting } from './lib/provide-vitral-i18n';
export { VitralI18nService } from './lib/vitral-i18n.service';
