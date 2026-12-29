import type { VitralDictionary, VitralLocale } from '../vitral-i18n.types';
import { VITRAL_LOCALES } from '../vitral-i18n.types';
import { VITRAL_COMMON_EN, VITRAL_COMMON_ES } from './vitral-common.dictionary';
import {
  VITRAL_MULTI_SELECT_EN,
  VITRAL_MULTI_SELECT_ES,
} from './vitral-multi-select.dictionary';

const VITRAL_ES_DICTIONARY = {
  ...VITRAL_COMMON_ES,
  ...VITRAL_MULTI_SELECT_ES,
} as const;

const VITRAL_EN_DICTIONARY = {
  ...VITRAL_COMMON_EN,
  ...VITRAL_MULTI_SELECT_EN,
} as const;

export type VitralTranslationKey = keyof typeof VITRAL_ES_DICTIONARY;

export type VitralDefaultDictionaries = Readonly<
  Record<VitralLocale, Readonly<VitralDictionary>>
>;

export const VITRAL_DEFAULT_DICTIONARIES: VitralDefaultDictionaries = Object.freeze({
  es: Object.freeze({ ...VITRAL_ES_DICTIONARY }),
  en: Object.freeze({ ...VITRAL_EN_DICTIONARY }),
});

export function resolveVitralDictionaries(
  overrides: Partial<Record<VitralLocale, VitralDictionary>> = {},
): VitralDefaultDictionaries {
  const resolved = {} as Record<VitralLocale, Readonly<VitralDictionary>>;

  for (const locale of VITRAL_LOCALES) {
    resolved[locale] = Object.freeze({
      ...VITRAL_DEFAULT_DICTIONARIES[locale],
      ...(overrides[locale] ?? {}),
    });
  }

  return Object.freeze(resolved);
}
