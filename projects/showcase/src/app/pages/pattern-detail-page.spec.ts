import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { VITRAL_PATTERN_DOCS } from '../docs/pattern-doc.registry';
import { createSamplePatternDoc } from '../testing/pattern-doc.fixture';
import { PatternDetailPage } from './pattern-detail-page';

describe('PatternDetailPage', () => {
  const sampleDoc = createSamplePatternDoc();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatternDetailPage],
      providers: [
        provideVitralI18n(),
        provideRouter([]),
        { provide: VITRAL_PATTERN_DOCS, useValue: [sampleDoc] },
      ],
    }).compileComponents();
  });

  it('muestra título, descripción, playground y snippets del pattern', () => {
    const fixture = TestBed.createComponent(PatternDetailPage);
    fixture.componentRef.setInput('id', 'demo-pattern');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent?.trim()).toBe(sampleDoc.title.es);
    expect(element.textContent).toContain(sampleDoc.description.es);
    expect(element.querySelector('app-playground')).not.toBeNull();
    expect(element.querySelector('app-code-block pre code')?.textContent).toContain(
      sampleDoc.snippets[0]?.code ?? '',
    );
    expect(element.querySelector('app-not-found-page')).toBeNull();
  });

  it('actualiza los textos de la ficha al cambiar el locale', () => {
    const fixture = TestBed.createComponent(PatternDetailPage);
    const i18n = TestBed.inject(VitralI18nService);
    fixture.componentRef.setInput('id', 'demo-pattern');
    fixture.detectChanges();

    i18n.setLocale('en');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent?.trim()).toBe(sampleDoc.title.en);
    expect(element.textContent).toContain(sampleDoc.description.en);
  });

  it('muestra el playground conectado al preview y actualiza los controles', () => {
    const fixture = TestBed.createComponent(PatternDetailPage);
    fixture.componentRef.setInput('id', 'demo-pattern');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[data-testid="sample-scenario"]')?.textContent?.trim()).toBe(
      'basic',
    );
    expect(element.querySelector('[data-testid="sample-items"]')?.textContent?.trim()).toBe('6');

    const checkbox = element.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();

    expect(element.querySelector('[data-testid="sample-flag"]')?.textContent?.trim()).toBe('true');
  });

  it('muestra la vista 404 con enlace al catálogo cuando el id no existe', () => {
    const fixture = TestBed.createComponent(PatternDetailPage);
    fixture.componentRef.setInput('id', 'id-inexistente');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-not-found-page')).not.toBeNull();
    expect(element.querySelector('h1')?.textContent?.trim()).toBe(
      SITE_CONTENT.es.pages.notFound.title,
    );
    const hrefs = Array.from(element.querySelectorAll('a')).map((link) =>
      link.getAttribute('href'),
    );
    expect(hrefs.some((href) => href?.includes('/patterns'))).toBeTrue();
    expect(element.querySelector('app-playground')).toBeNull();
  });
});
