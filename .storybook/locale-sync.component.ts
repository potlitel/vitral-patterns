import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';

import { VitralI18nService, type VitralLocale } from '@vitral/patterns/i18n';

/**
 * Wrapper de Storybook que sincroniza el global `locale` con el servicio i18n
 * de Vitral y con el atributo `lang` del documento.
 */
@Component({
  selector: 'vitral-storybook-locale-sync',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content />',
})
export class StorybookLocaleSync {
  readonly locale = input<VitralLocale>('es');
  private readonly i18n = inject(VitralI18nService);

  constructor() {
    effect(() => {
      const locale = this.locale();
      this.i18n.setLocale(locale);
      document.documentElement.lang = locale;
    });
  }
}
