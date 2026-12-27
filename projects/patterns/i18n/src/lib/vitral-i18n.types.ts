export type VitralLocale = 'es' | 'en';

export const VITRAL_LOCALES: readonly VitralLocale[] = ['es', 'en'] as const;

export type VitralDictionary = Record<string, string>;

export interface VitralI18nConfig {
  defaultLocale?: VitralLocale;
  fallbackLocale?: VitralLocale;
  overrides?: Partial<Record<VitralLocale, VitralDictionary>>;
}

export interface VitralI18nTestingConfig {
  locale?: VitralLocale;
  overrides?: Partial<Record<VitralLocale, VitralDictionary>>;
}
