import { Injectable, Signal, inject, signal } from '@angular/core';

import { createVitralI18nResolvedConfig } from './vitral-i18n.config';
import {
  VITRAL_I18N_CONFIG,
  VITRAL_I18N_LOCALE_WRITER,
  type VitralI18nResolvedConfig,
} from './vitral-i18n.tokens';
import type { VitralLocale } from './vitral-i18n.types';

@Injectable({ providedIn: 'root' })
export class VitralI18nService {
  private readonly config = inject(VITRAL_I18N_CONFIG, { optional: true });
  private readonly localeWriter = inject(VITRAL_I18N_LOCALE_WRITER, { optional: true });
  private readonly resolvedConfig: VitralI18nResolvedConfig =
    this.config ?? createVitralI18nResolvedConfig();
  private readonly localeState = signal<VitralLocale>(this.resolvedConfig.defaultLocale);

  readonly locale: Signal<VitralLocale> = this.localeState.asReadonly();

  t(key: string, params?: Record<string, string | number>): string {
    const activeLocale = this.localeState();
    const translation =
      this.lookup(activeLocale, key) ?? this.lookup(this.resolvedConfig.fallbackLocale, key);

    if (translation === undefined) {
      return key;
    }

    return this.interpolate(translation, params);
  }

  setLocale(locale: VitralLocale): void {
    if (this.localeWriter) {
      this.localeWriter.write(locale);
      return;
    }

    this.localeState.set(locale);
  }

  /**
   * @internal
   * Refleja un cambio de locale originado en una fuente externa sin volver a
   * delegar en el writer, evitando ciclos entre el core y el puente.
   */
  setLocaleFromExternal(locale: VitralLocale): void {
    this.localeState.set(locale);
  }

  private lookup(locale: VitralLocale, key: string): string | undefined {
    const dictionary = this.resolvedConfig.dictionaries[locale];

    if (!Object.prototype.hasOwnProperty.call(dictionary, key)) {
      return undefined;
    }

    return dictionary[key];
  }

  private interpolate(template: string, params?: Record<string, string | number>): string {
    if (!params) {
      return template;
    }

    return template.replace(/\{\{\s*([^{}\s]+)\s*\}\}/g, (match: string, param: string) => {
      if (!Object.prototype.hasOwnProperty.call(params, param)) {
        return match;
      }

      return String(params[param]);
    });
  }
}
