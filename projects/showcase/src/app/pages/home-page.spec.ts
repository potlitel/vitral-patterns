import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { HomePage } from './home-page';

describe('HomePage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideVitralI18n(), provideRouter([])],
    }).compileComponents();
  });

  it('muestra la portada con accesos a guía, catálogo y laboratorio sin placeholders', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const text = element.textContent ?? '';

    expect(element.querySelectorAll('h1').length).toBe(1);
    expect(text).toContain(SITE_CONTENT.es.pages.home.title);
    expect(text).toContain(SITE_CONTENT.es.pages.home.cards.guide.title);
    expect(text).toContain(SITE_CONTENT.es.pages.home.cards.patterns.title);
    expect(text).toContain(SITE_CONTENT.es.pages.home.cards.lab.title);
    expect(text).toContain(SITE_CONTENT.es.pages.home.statusText);
    expect(SITE_CONTENT.es.pages.home.statusText).toContain('Selección múltiple');
    expect(text).not.toContain('PATTERNS_PLACEHOLDER');
    expect(text).not.toContain('FIXTURES_PLACEHOLDER');
    expect(text).not.toContain('Foundation smoke');

    const hrefs = Array.from(element.querySelectorAll('a')).map(
      (anchor) => anchor.getAttribute('href') ?? '',
    );
    expect(hrefs.some((href) => href.includes('/guia'))).toBeTrue();
    expect(hrefs.some((href) => href.includes('/patterns'))).toBeTrue();
    expect(hrefs.some((href) => href.includes('/laboratorio'))).toBeTrue();
    expect(element.querySelector('main')).toBeNull();
  });

  it('actualiza los textos al cambiar el locale activo', () => {
    const fixture = TestBed.createComponent(HomePage);
    const i18n = TestBed.inject(VitralI18nService);
    fixture.detectChanges();

    i18n.setLocale('en');
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain(SITE_CONTENT.en.pages.home.title);
    expect(text).toContain(SITE_CONTENT.en.pages.home.cards.guide.title);
    expect(text).toContain(SITE_CONTENT.en.pages.home.statusText);
    expect(SITE_CONTENT.en.pages.home.statusText).toContain('Multi select');
  });
});
