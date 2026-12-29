import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';

import { provideVitralI18n } from '@vitral/patterns/i18n';

import { App } from './app';
import { routes } from './app.routes';
import { SITE_CONTENT } from './content/site-content';
import { multiSelectPatternDoc } from './docs/multi-select.doc';
import { VITRAL_PATTERN_DOCS } from './docs/pattern-doc.registry';
import { createSamplePatternDoc } from './testing/pattern-doc.fixture';

function currentH1(element: HTMLElement): string {
  return element.querySelector('h1')?.textContent?.trim() ?? '';
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideVitralI18n(), provideRouter(routes, withComponentInputBinding())],
    }).compileComponents();
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.lang = 'es';
    const active = document.activeElement;
    if (active instanceof HTMLElement) {
      active.blur();
    }
  });

  async function renderApp() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;

    async function navigate(url: string): Promise<void> {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      fixture.detectChanges();
    }

    return { fixture, router, element, navigate };
  }

  it('renderiza el shell accesible y navega por las rutas lazy con título y lang', async () => {
    const { element, navigate } = await renderApp();

    expect(element.querySelector('header')).not.toBeNull();
    expect(element.querySelector('nav')).not.toBeNull();
    expect(element.querySelector('main#main-content')).not.toBeNull();
    expect(element.querySelector('footer')).not.toBeNull();

    await navigate('/');
    expect(currentH1(element)).toBe(SITE_CONTENT.es.pages.home.title);
    expect(document.title).toBe(SITE_CONTENT.es.pages.home.documentTitle);
    expect(document.documentElement.lang).toBe('es');
    let activeLink = element.querySelector('a[aria-current="page"]');
    expect(activeLink?.textContent?.trim()).toBe(SITE_CONTENT.es.shell.nav.home);

    await navigate('/guia');
    expect(currentH1(element)).toBe(SITE_CONTENT.es.pages.guide.title);
    expect(document.title).toBe(SITE_CONTENT.es.pages.guide.documentTitle);
    expect(element.querySelectorAll('app-code-block').length).toBeGreaterThan(0);
    activeLink = element.querySelector('a[aria-current="page"]');
    expect(activeLink?.textContent?.trim()).toBe(SITE_CONTENT.es.shell.nav.guide);

    await navigate('/patterns');
    expect(currentH1(element)).toBe(SITE_CONTENT.es.pages.patterns.title);
    expect(element.textContent).toContain(SITE_CONTENT.es.pages.patterns.emptyTitle);
    expect(document.title).toBe(SITE_CONTENT.es.pages.patterns.documentTitle);

    await navigate('/laboratorio');
    expect(currentH1(element)).toBe(SITE_CONTENT.es.pages.lab.title);
    expect(element.querySelector('app-playground')).not.toBeNull();
    expect(document.title).toBe(SITE_CONTENT.es.pages.lab.documentTitle);
  });

  it('muestra la vista 404 accesible en rutas desconocidas', async () => {
    const { element, navigate } = await renderApp();

    await navigate('/ruta-que-no-existe');

    expect(currentH1(element)).toBe(SITE_CONTENT.es.pages.notFound.title);
    expect(document.title).toBe(SITE_CONTENT.es.pages.notFound.documentTitle);
    const hrefs = Array.from(element.querySelectorAll('main a')).map((link) =>
      link.getAttribute('href'),
    );
    expect(hrefs).toContain('/');
    expect(hrefs).toContain('/patterns');
  });

  it('cambia textos, lang y título al cambiar de idioma sin recargar', async () => {
    const { fixture, element, navigate } = await renderApp();

    await navigate('/guia');
    expect(document.documentElement.lang).toBe('es');
    expect(document.title).toBe(SITE_CONTENT.es.pages.guide.documentTitle);

    const englishButton = element.querySelector(
      'button[aria-label="English"]',
    ) as HTMLButtonElement;
    englishButton.click();
    fixture.detectChanges();

    expect(document.documentElement.lang).toBe('en');
    expect(currentH1(element)).toBe(SITE_CONTENT.en.pages.guide.title);
    expect(document.title).toBe(SITE_CONTENT.en.pages.guide.documentTitle);
    expect(element.textContent).toContain(SITE_CONTENT.en.shell.nav.guide);

    await navigate('/patterns');
    expect(document.documentElement.lang).toBe('en');
    expect(currentH1(element)).toBe(SITE_CONTENT.en.pages.patterns.title);
    expect(document.title).toBe(SITE_CONTENT.en.pages.patterns.documentTitle);

    const spanishButton = element.querySelector(
      'button[aria-label="Spanish"]',
    ) as HTMLButtonElement;
    spanishButton.click();
    fixture.detectChanges();

    expect(document.documentElement.lang).toBe('es');
    expect(currentH1(element)).toBe(SITE_CONTENT.es.pages.patterns.title);
    expect(document.title).toBe(SITE_CONTENT.es.pages.patterns.documentTitle);
  });
});

describe('App con registro de patterns', () => {
  const sampleDoc = createSamplePatternDoc();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideVitralI18n(),
        provideRouter(routes, withComponentInputBinding()),
        { provide: VITRAL_PATTERN_DOCS, useValue: [sampleDoc] },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.lang = 'es';
  });

  async function renderApp() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;

    return {
      element,
      async navigate(url: string): Promise<void> {
        await router.navigateByUrl(url);
        await fixture.whenStable();
        fixture.detectChanges();
      },
    };
  }

  it('lista el pattern en el catálogo y abre su ficha con el id de la ruta', async () => {
    const { element, navigate } = await renderApp();

    await navigate('/patterns');
    expect(element.textContent).toContain(sampleDoc.title.es);
    expect(element.querySelector('a[href="/patterns/demo-pattern"]')).not.toBeNull();

    await navigate('/patterns/demo-pattern');
    expect(currentH1(element)).toBe(sampleDoc.title.es);
    expect(document.title).toBe(`${sampleDoc.title.es} — Vitral Patterns`);
    expect(element.querySelector('app-playground')).not.toBeNull();
    expect(element.querySelector('app-code-block')).not.toBeNull();
  });

  it('muestra la vista 404 cuando el id del pattern no existe', async () => {
    const { element, navigate } = await renderApp();

    await navigate('/patterns/id-inexistente');

    expect(currentH1(element)).toBe(SITE_CONTENT.es.pages.notFound.title);
    expect(document.title).toBe(SITE_CONTENT.es.pages.notFound.documentTitle);
    expect(element.querySelector('main a[href="/patterns"]')).not.toBeNull();
  });
});

describe('App con el catálogo real de multi-select', () => {
  const esTitle = 'Selección múltiple';
  const enTitle = 'Multi select';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideVitralI18n(),
        provideRouter(routes, withComponentInputBinding()),
        { provide: VITRAL_PATTERN_DOCS, useValue: [multiSelectPatternDoc] },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.lang = 'es';
  });

  async function renderApp() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;

    return {
      fixture,
      element,
      async navigate(url: string): Promise<void> {
        await router.navigateByUrl(url);
        await fixture.whenStable();
        fixture.detectChanges();
      },
    };
  }

  it('muestra la ficha de multi-select en el catálogo y en su ruta en es y en', async () => {
    const { fixture, element, navigate } = await renderApp();

    await navigate('/patterns');
    expect(element.textContent).toContain(esTitle);
    expect(element.querySelector('a[href="/patterns/multi-select"]')).not.toBeNull();

    await navigate('/patterns/multi-select');
    expect(currentH1(element)).toBe(esTitle);
    expect(element.textContent).toContain(multiSelectPatternDoc.description.es);
    expect(document.title).toBe(`${esTitle} — ${SITE_CONTENT.es.pages.patternDetail.documentTitleSuffix}`);
    expect(element.querySelector('app-playground')).not.toBeNull();
    expect(element.querySelectorAll('app-code-block').length).toBe(2);
    expect(element.querySelector('app-multi-select-preview')).not.toBeNull();
    expect(element.querySelector('[data-testid="multi-select-items"]')?.textContent?.trim()).toBe('6');
    expect(element.querySelector('[data-testid="playground-preview"]')).not.toBeNull();

    const englishButton = element.querySelector<HTMLButtonElement>('button[aria-label="English"]');
    expect(englishButton).not.toBeNull();
    englishButton?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(currentH1(element)).toBe(enTitle);
    expect(element.textContent).toContain(multiSelectPatternDoc.description.en);
    expect(element.textContent).toContain('Playground');
    expect(element.textContent).toContain(SITE_CONTENT.en.previews.multiSelect.title);
    expect(element.querySelector('app-code-block')?.textContent).toContain('VitralMultiSelect');
    const trigger = element.querySelector<HTMLButtonElement>('button[aria-haspopup="listbox"]');
    expect(trigger?.textContent?.trim()).toBe('Select');
    expect(trigger?.getAttribute('aria-label')).toContain(
      SITE_CONTENT.en.previews.multiSelect.fieldLabel,
    );
    expect(
      element.querySelector('[data-testid="multi-select-status"]')?.textContent?.trim(),
    ).toBe(SITE_CONTENT.en.previews.multiSelect.statusActive);

    await navigate('/patterns');
    expect(element.textContent).toContain(enTitle);
    expect(element.querySelector('a[href="/patterns/multi-select"]')).not.toBeNull();
  });
});
