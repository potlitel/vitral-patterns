import { Injectable, computed, inject } from '@angular/core';

import { VitralI18nService } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from './site-content';
import type { LocalizedText, SiteContent } from './site-content.types';

/**
 * Selecciona el contenido bilingüe del showcase según el locale activo de
 * `VitralI18nService`, que sigue siendo la única fuente de idioma.
 */
@Injectable({ providedIn: 'root' })
export class ShowcaseContentService {
  private readonly i18n = inject(VitralI18nService);

  readonly locale = this.i18n.locale;
  readonly content = computed<SiteContent>(() => SITE_CONTENT[this.i18n.locale()]);

  localize(text: LocalizedText): string {
    return text[this.i18n.locale()];
  }

  interpolate(template: string, params: Readonly<Record<string, string | number>>): string {
    return template.replace(/\{\{\s*([^{}\s]+)\s*\}\}/g, (match, key: string) =>
      Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match,
    );
  }
}
