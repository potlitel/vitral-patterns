import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { provideVitralI18n } from '@vitral/patterns/i18n';

import { multiSelectPatternDoc } from './docs/multi-select.doc';
import { VITRAL_PATTERN_DOCS } from './docs/pattern-doc.registry';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    ...provideVitralI18n(),
    { provide: VITRAL_PATTERN_DOCS, useValue: [multiSelectPatternDoc] },
  ],
};
