import type { SiteContent } from './site-content.types';

export const SITE_CONTENT_EN: SiteContent = {
  shell: {
    brandName: 'Vitral',
    brandSuffix: 'Patterns',
    skipToContent: 'Skip to main content',
    mainLabel: 'Main content',
    primaryNavLabel: 'Primary navigation',
    nav: {
      home: 'Home',
      guide: 'Guide',
      patterns: 'Patterns',
      lab: 'Lab',
    },
    localeLabel: 'Site language',
    localeNames: {
      es: 'Spanish',
      en: 'English',
    },
    themeToggle: 'Dark theme',
    footer: 'Vitral Patterns · Documentation for the reusable Angular patterns palette.',
  },
  pages: {
    home: {
      documentTitle: 'Vitral Patterns — Showcase',
      eyebrow: 'Pattern documentation',
      title: 'Reusable patterns for Angular applications',
      subtitle:
        'Vitral brings together an accessible pattern palette, semantic tokens and shared scenarios to document and test each component from day one.',
      cards: {
        guide: {
          title: 'Consumption guide',
          description:
            'Installation, styles, internationalization, testing and the optional ngx-translate bridge.',
          action: 'Read the guide',
        },
        patterns: {
          title: 'Pattern catalog',
          description:
            'Entries with bilingual documentation, a fixture-powered playground and copyable snippets.',
          action: 'Browse the catalog',
        },
        lab: {
          title: 'Platform lab',
          description:
            'A live demo of the playground with the @vitral/fixtures demo scenarios and foundation.',
          action: 'Open the lab',
        },
      },
      statusTitle: 'Current status',
      statusText:
        'The catalog now includes its first pattern, Multi select, with an entry, playground and snippets. The guide and the lab complete the platform in both languages.',
    },
    guide: {
      documentTitle: 'Consumption guide — Vitral Patterns',
      eyebrow: 'Consumption guide',
      title: 'How to consume @vitral/patterns',
      subtitle:
        'Verified steps to install the package, import its styles, enable i18n and add the optional ngx-translate bridge.',
      tocLabel: 'Guide sections',
      sections: {
        install: {
          id: 'install',
          title: 'Installation',
          summary: 'Add the package and its UI peers to your Angular 20 application.',
          paragraphs: [
            '@vitral/patterns is published as an Angular 20 package. Your application already provides @angular/core, @angular/common and @angular/forms as peers.',
            'Install the foundation UI peers too: @angular/cdk, @ng-icons/core, @ng-icons/lucide and @spartan-ng/brain. If you use the ngx-translate bridge, add @ngx-translate/core within the compatible >=16 <18 range.',
          ],
          snippets: [
            {
              id: 'install-dependencies',
              language: 'bash',
              title: 'Install with Yarn',
              code: 'yarn add @vitral/patterns @angular/cdk @ng-icons/core @ng-icons/lucide @spartan-ng/brain',
            },
          ],
        },
        styles: {
          id: 'styles',
          title: 'Styles and tokens',
          summary:
            'Import the precompiled CSS once and consume Vitral semantic tokens.',
          paragraphs: [
            'The library build exposes @vitral/patterns/styles.css with the light and dark theme tokens and the utilities used by the wrappers. It does not include the Tailwind preflight and does not require Tailwind at runtime.',
            'Add the file to your application style configuration before your own styles or import it from your SCSS sheet. The dark theme is enabled by adding the dark class to the root element.',
          ],
          snippets: [
            {
              id: 'styles-angular-json',
              language: 'json',
              title: 'Configure angular.json',
              code: `{
  "styles": [
    "node_modules/@vitral/patterns/styles.css",
    "src/styles.scss"
  ]
}`,
            },
            {
              id: 'styles-scss-import',
              language: 'scss',
              title: 'Import from SCSS',
              code: "@import '@vitral/patterns/styles.css';",
            },
          ],
        },
        i18n: {
          id: 'i18n',
          title: 'Internationalization',
          summary:
            'Configure provideVitralI18n and consume the reactive service to switch languages without reloading.',
          paragraphs: [
            'provideVitralI18n registers the es and en dictionaries, the initial locale (es by default) and the fallback locale (en by default). Keys follow the vitral.<namespace>.<key> contract.',
            'VitralI18nService exposes locale as a signal, t(key, params) to translate and setLocale(locale) to switch languages. Reading t() in a template updates the view when the locale changes.',
          ],
          snippets: [
            {
              id: 'i18n-app-config',
              language: 'ts',
              title: 'Register the provider in app.config.ts',
              code: `import { ApplicationConfig } from '@angular/core';
import { provideVitralI18n } from '@vitral/patterns/i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideVitralI18n({
      defaultLocale: 'es',
      fallbackLocale: 'en',
    }),
  ],
};`,
            },
            {
              id: 'i18n-component',
              language: 'ts',
              title: 'Translate and switch language in a component',
              code: `import { Component, inject } from '@angular/core';
import { VitralI18nService } from '@vitral/patterns/i18n';

@Component({
  selector: 'app-example',
  template: \`
    <p>{{ i18n.t('vitral.common.search') }}</p>
    <button type="button" (click)="i18n.setLocale(i18n.locale() === 'es' ? 'en' : 'es')">
      ES / EN
    </button>
  \`,
})
export class ExampleComponent {
  readonly i18n = inject(VitralI18nService);
}`,
            },
          ],
        },
        testing: {
          id: 'testing',
          title: 'Testing',
          summary:
            'Use provideVitralI18nTesting to pin the locale and overrides in unit tests.',
          paragraphs: [
            'The testing helper configures the dictionaries and the locale without running the full application bootstrap.',
            'You can override keys per locale with overrides; overrides merge into the defaults without mutating them.',
          ],
          snippets: [
            {
              id: 'testing-provider',
              language: 'ts',
              title: 'Configure TestBed with the English locale',
              code: `import { TestBed } from '@angular/core/testing';
import { VitralI18nService, provideVitralI18nTesting } from '@vitral/patterns/i18n';

TestBed.configureTestingModule({
  providers: provideVitralI18nTesting({
    locale: 'en',
    overrides: { en: { 'vitral.common.search': 'Find' } },
  }),
});

const i18n = TestBed.inject(VitralI18nService);
expect(i18n.t('vitral.common.search')).toBe('Find');`,
            },
          ],
        },
        'ngx-translate': {
          id: 'ngx-translate',
          title: 'ngx-translate bridge',
          summary:
            'If your application already uses ngx-translate, synchronize the locale with provideVitralI18nWithNgxTranslate.',
          paragraphs: [
            'Install @ngx-translate/core (>=16 <18) and register provideTranslateService together with provideVitralI18nWithNgxTranslate. The bridge does not configure loaders, HttpClient or the application initial language.',
            'The bridge registers the es and en dictionaries in TranslateService, listens to onLangChange and delegates setLocale to translate.use(locale), keeping a single source of truth. The vitral.* keys are owned by Vitral; customize them with overrides.',
          ],
          snippets: [
            {
              id: 'ngx-translate-bootstrap',
              language: 'ts',
              title: 'Bootstrap with ngx-translate',
              code: `import { bootstrapApplication } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { provideVitralI18nWithNgxTranslate } from '@vitral/patterns/ngx-translate';

import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideTranslateService(),
    provideVitralI18nWithNgxTranslate({
      defaultLocale: 'es',
      fallbackLocale: 'en',
    }),
  ],
});`,
            },
          ],
        },
      },
    },
    patterns: {
      documentTitle: 'Pattern catalog — Vitral Patterns',
      eyebrow: 'Catalog',
      title: 'Documented patterns',
      subtitle:
        'Each entry combines a bilingual description, fixture scenarios, a live playground and copyable snippets.',
      listLabel: 'List of documented patterns',
      emptyTitle: 'There are no patterns in the catalog yet',
      emptyDescription:
        'Patterns will be published here as they are extracted with their entry, scenarios and snippets. In the meantime, you can explore the consumption guide and the platform lab.',
      viewPattern: 'View pattern entry',
    },
    patternDetail: {
      documentTitleSuffix: 'Vitral Patterns',
      backToCatalog: 'Back to catalog',
      playgroundTitle: 'Playground',
      snippetsTitle: 'Snippets',
      noSnippets: 'This pattern does not have published snippets yet.',
    },
    lab: {
      documentTitle: 'Platform lab — Vitral Patterns',
      eyebrow: 'Lab',
      title: 'Platform lab',
      subtitle:
        'A live example of the reusable playground with the shared @vitral/fixtures demo scenarios and foundation components.',
      notice:
        'This page demonstrates the documentation platform; it is not a public pattern from the catalog.',
      demoTitle: 'Shared scenarios',
      preview: {
        title: 'Scenario preview',
        loading: 'Loading items…',
        error: 'The items could not be loaded.',
        empty: 'There are no items to display.',
        itemCount: '{{count}} items in the scenario',
        listLabel: 'Scenario items',
        stateLabel: 'Scenario state: {{state}}',
        states: {
          ready: 'Ready',
          loading: 'Loading',
          error: 'Error',
        },
        statuses: {
          active: 'Active',
          inactive: 'Inactive',
          pending: 'Pending',
        },
      },
    },
    notFound: {
      documentTitle: 'Page not found — Vitral Patterns',
      eyebrow: 'Error 404',
      title: 'We could not find this page',
      description:
        'The requested route does not exist or the pattern has not been published in the catalog yet.',
      backHome: 'Back to home',
      backCatalog: 'Go to the pattern catalog',
    },
  },
  playground: {
    regionLabel: 'Scenario playground',
    scenarioLabel: 'Scenario',
    controlsLegend: 'Scenario controls',
    previewTitle: 'Live preview',
    noScenarios: 'There are no scenarios available for this playground.',
  },
  previews: {
    multiSelect: {
      title: 'Ports and terminals',
      subtitle:
        'Pick destinations with search, keyboard and removable chips; every change is reflected in the FormControl.',
      inspectorTitle: 'Live inspector',
      fieldLabel: 'Destination ports',
      fieldHelper:
        'Type to filter by city or terminal. You can select more than one destination.',
      emptyDatasetNotice:
        'This scenario has no sites available; open the list to see the pattern empty state.',
      selectedTitle: 'Current selection',
      selectedEmpty: 'No destinations selected yet.',
      selectedCount: '{{selected}} of {{total}} selected',
      controlTitle: 'FormControl value',
      controlHint: 'The array updates on every change emitted by the pattern.',
      eventsTitle: 'selectionChange events',
      eventsCount: 'Emitted: {{count}}',
      eventsEmpty: 'Open the list and pick a destination to see the activity.',
      eventEntry: 'Event #{{index}}',
      statusActive: 'Enabled',
      statusDisabled: 'Disabled',
      disabledNotice:
        'The control is disabled from the playground controls and keeps its current selection.',
      keyboardTitle: 'Keyboard shortcuts',
      keyboardNavigate: '↑ ↓ Navigate',
      keyboardSelect: 'Enter Select',
      keyboardClose: 'Esc Close',
      keyboardSearch: 'Type Search',
      datasetNote:
        'Sample data: synthetic port catalog from @vitral/fixtures; not real operational data.',
      itemsUnit: 'sites',
    },
  },
  codeBlock: {
    copyAction: 'Copy code',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    copiedMessage: 'Code copied to the clipboard.',
    errorMessage:
      'The code could not be copied automatically. Select it and copy it manually.',
  },
};
