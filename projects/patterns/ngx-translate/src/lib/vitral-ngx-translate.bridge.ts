import { DestroyRef, InjectionToken, Injectable, inject } from '@angular/core';
import { TranslateService, type TranslationObject } from '@ngx-translate/core';
import {
  VITRAL_LOCALES,
  type VitralDefaultDictionaries,
  type VitralDictionary,
  type VitralLocale,
  VitralI18nService,
} from '@vitral/patterns/i18n';

export interface VitralNgxTranslateBridgeConfig {
  readonly dictionaries: VitralDefaultDictionaries;
  readonly fallbackLocale: VitralLocale;
}

export const VITRAL_NGX_TRANSLATE_BRIDGE_CONFIG =
  new InjectionToken<VitralNgxTranslateBridgeConfig>('VITRAL_NGX_TRANSLATE_BRIDGE_CONFIG');

interface TranslateServiceWithCurrentLangGetter {
  getCurrentLang?: () => string;
}

@Injectable()
export class VitralNgxTranslateBridge {
  private readonly translate = inject(TranslateService);
  private readonly i18n = inject(VitralI18nService);
  private readonly config = inject(VITRAL_NGX_TRANSLATE_BRIDGE_CONFIG);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.registerDictionaries();
    this.applyLanguage(this.readActiveLanguage());

    const subscription = this.translate.onLangChange.subscribe(({ lang }) => {
      this.applyLanguage(lang);
    });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  private registerDictionaries(): void {
    for (const locale of VITRAL_LOCALES) {
      this.translate.setTranslation(
        locale,
        toNestedTranslationObject(this.config.dictionaries[locale]),
        true,
      );
    }
  }

  private readActiveLanguage(): string | undefined {
    const translateWithGetter = this.translate as TranslateService &
      TranslateServiceWithCurrentLangGetter;

    return typeof translateWithGetter.getCurrentLang === 'function'
      ? translateWithGetter.getCurrentLang()
      : this.translate.currentLang;
  }

  private applyLanguage(language: string | undefined): void {
    if (!language) {
      return;
    }

    const locale = toVitralLocale(language) ?? this.config.fallbackLocale;
    this.i18n.setLocaleFromExternal(locale);
  }
}

function toVitralLocale(language: string): VitralLocale | undefined {
  return language === 'es' || language === 'en' ? language : undefined;
}

function toNestedTranslationObject(dictionary: VitralDictionary): TranslationObject {
  const nested: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(dictionary)) {
    const segments = key.split('.');
    const leaf = segments[segments.length - 1];
    let branch = nested;

    for (const segment of segments.slice(0, -1)) {
      const current = branch[segment];

      if (typeof current !== 'object' || current === null || Array.isArray(current)) {
        branch[segment] = {};
      }

      branch = branch[segment] as Record<string, unknown>;
    }

    branch[leaf] = value;
  }

  return nested as TranslationObject;
}
