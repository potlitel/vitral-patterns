import { TestBed } from '@angular/core/testing';

import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { GUIDE_SECTION_IDS } from '../content/site-content.types';
import { GuidePage } from './guide-page';

describe('GuidePage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuidePage],
      providers: [provideVitralI18n()],
    }).compileComponents();
  });

  function allSnippetText(element: HTMLElement): string {
    return Array.from(element.querySelectorAll('pre code'))
      .map((code) => code.textContent ?? '')
      .join('\n');
  }

  it('muestra las secciones de la guía en ambos idiomas con anclas', () => {
    const fixture = TestBed.createComponent(GuidePage);
    const i18n = TestBed.inject(VitralI18nService);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    for (const locale of ['es', 'en'] as const) {
      i18n.setLocale(locale);
      fixture.detectChanges();

      expect(element.querySelector('h1')?.textContent?.trim()).toBe(
        SITE_CONTENT[locale].pages.guide.title,
      );
      expect(element.querySelectorAll('section[id^="guide-"]').length).toBe(
        GUIDE_SECTION_IDS.length,
      );

      for (const sectionId of GUIDE_SECTION_IDS) {
        expect(element.querySelector(`#guide-${sectionId}`)).not.toBeNull();
        expect(element.textContent).toContain(
          SITE_CONTENT[locale].pages.guide.sections[sectionId].title,
        );
      }
    }
  });

  it('incluye ejemplos alineados con la API real en ambos idiomas', () => {
    const fixture = TestBed.createComponent(GuidePage);
    const i18n = TestBed.inject(VitralI18nService);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    for (const locale of ['es', 'en'] as const) {
      i18n.setLocale(locale);
      fixture.detectChanges();
      const snippets = allSnippetText(element);

      expect(snippets).toContain('@vitral/patterns');
      expect(snippets).toContain('@vitral/patterns/styles.css');
      expect(snippets).toContain('@vitral/patterns/i18n');
      expect(snippets).toContain('@vitral/patterns/ngx-translate');
      expect(snippets).toContain('provideVitralI18n');
      expect(snippets).toContain('provideVitralI18nTesting');
      expect(snippets).toContain('provideVitralI18nWithNgxTranslate');
      expect(snippets).toContain('provideTranslateService');
    }
  });

  it('los snippets no exponen secretos, datos internos ni llamadas de red', () => {
    const fixture = TestBed.createComponent(GuidePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const snippets = allSnippetText(element);

    expect(snippets).not.toMatch(/Agrimpex|graphql|\bfetch\s*\(|HttpClient|https?:\/\//i);
    expect(element.querySelectorAll('app-code-block').length).toBeGreaterThanOrEqual(
      GUIDE_SECTION_IDS.length,
    );
  });
});
