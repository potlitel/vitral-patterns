import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { VITRAL_PATTERN_DOCS } from '../docs/pattern-doc.registry';
import { createSamplePatternDoc } from '../testing/pattern-doc.fixture';
import { PatternsCatalogPage } from './patterns-catalog-page';

describe('PatternsCatalogPage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('muestra un estado vacío accesible sin enlaces rotos cuando el registro está vacío', async () => {
    await TestBed.configureTestingModule({
      imports: [PatternsCatalogPage],
      providers: [provideVitralI18n(), provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(PatternsCatalogPage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const status = element.querySelector('[role="status"]');

    expect(status).not.toBeNull();
    expect(status?.textContent).toContain(SITE_CONTENT.es.pages.patterns.emptyTitle);
    expect(status?.textContent).toContain(SITE_CONTENT.es.pages.patterns.emptyDescription);
    expect(element.querySelectorAll('a').length).toBe(0);
  });

  it('lista los patterns del registro con enlaces localizados', async () => {
    const sampleDoc = createSamplePatternDoc();
    await TestBed.configureTestingModule({
      imports: [PatternsCatalogPage],
      providers: [
        provideVitralI18n(),
        provideRouter([]),
        { provide: VITRAL_PATTERN_DOCS, useValue: [sampleDoc] },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PatternsCatalogPage);
    const i18n = TestBed.inject(VitralI18nService);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain(sampleDoc.title.es);
    expect(element.textContent).toContain(sampleDoc.description.es);
    const link = element.querySelector('a') as HTMLAnchorElement;
    expect(link).not.toBeNull();
    expect(link.getAttribute('href')).toContain('/patterns/demo-pattern');
    expect(link.getAttribute('aria-label')).toContain(sampleDoc.title.es);

    i18n.setLocale('en');
    fixture.detectChanges();

    expect(element.textContent).toContain(sampleDoc.title.en);
    expect(element.textContent).toContain(sampleDoc.description.en);
    expect(element.querySelector('a')?.getAttribute('aria-label')).toContain(sampleDoc.title.en);
  });
});
