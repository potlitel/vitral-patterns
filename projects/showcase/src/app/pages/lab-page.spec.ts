import { TestBed } from '@angular/core/testing';

import { demoScenarios } from '@vitral/fixtures';
import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { LabPage } from './lab-page';

describe('LabPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LabPage],
      providers: [provideVitralI18n()],
    }).compileComponents();
  });

  async function createLabPage() {
    const fixture = TestBed.createComponent(LabPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  function query<T extends Element>(element: HTMLElement, selector: string): T {
    const result = element.querySelector(selector);
    if (!result) {
      throw new Error(`No se encontró ${selector}`);
    }
    return result as T;
  }

  it('usa los escenarios compartidos de @vitral/fixtures sin copias locales', async () => {
    const fixture = await createLabPage();
    const instance = fixture.componentInstance as unknown as { scenarios: unknown };

    expect(instance.scenarios).toBe(demoScenarios);

    const element = fixture.nativeElement as HTMLElement;
    const scenarioSelect = query<HTMLSelectElement>(element, 'select');
    expect(Array.from(scenarioSelect.options).map((option) => option.value)).toEqual(
      demoScenarios.map((scenario) => scenario.id),
    );
    expect(element.textContent).not.toContain('PATTERNS_PLACEHOLDER');
    expect(element.textContent).not.toContain('FIXTURES_PLACEHOLDER');
  });

  it('muestra el estado inicial, el contador y el título localizado', async () => {
    const fixture = await createLabPage();
    const element = fixture.nativeElement as HTMLElement;
    const preview = query<HTMLElement>(element, 'app-lab-preview');

    expect(query(preview, '[data-testid="lab-preview-heading"]').textContent?.trim()).toBe(
      SITE_CONTENT.es.pages.lab.preview.title,
    );
    expect(query(preview, '[data-testid="lab-preview-count"]').textContent?.trim()).toBe(
      '6 elementos en el escenario',
    );
    expect(preview.textContent).toContain('Estado del escenario: Listo');
    expect(preview.querySelectorAll('li').length).toBe(6);
  });

  it('recorre los estados demo desde el selector de escenarios', async () => {
    const fixture = await createLabPage();
    const element = fixture.nativeElement as HTMLElement;
    const scenarioSelect = query<HTMLSelectElement>(element, 'select');
    const preview = query<HTMLElement>(element, 'app-lab-preview');

    scenarioSelect.value = 'empty';
    scenarioSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(query(preview, '[data-testid="lab-preview-count"]').textContent).toContain('0 elementos');
    expect(preview.textContent).toContain(SITE_CONTENT.es.pages.lab.preview.empty);

    scenarioSelect.value = 'loading';
    scenarioSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(preview.textContent).toContain(SITE_CONTENT.es.pages.lab.preview.loading);
    expect(preview.textContent).toContain('Estado del escenario: Cargando');

    scenarioSelect.value = 'error';
    scenarioSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(preview.textContent).toContain(SITE_CONTENT.es.pages.lab.preview.error);
    expect(preview.textContent).toContain('Estado del escenario: Error');

    scenarioSelect.value = 'many-items';
    scenarioSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(query(preview, '[data-testid="lab-preview-count"]').textContent).toContain('50 elementos');
    expect(preview.querySelectorAll('li').length).toBe(50);
  });

  it('refleja los controles booleanos, de texto y de selección en la preview', async () => {
    const fixture = await createLabPage();
    const element = fixture.nativeElement as HTMLElement;
    const preview = query<HTMLElement>(element, 'app-lab-preview');

    const checkbox = query<HTMLInputElement>(element, 'input[type="checkbox"]');
    checkbox.click();
    fixture.detectChanges();
    expect(preview.querySelector('[data-testid="lab-preview-count"]')).toBeNull();

    checkbox.click();
    fixture.detectChanges();
    const textInput = query<HTMLInputElement>(element, 'input[type="text"]');
    textInput.value = 'Título personalizado';
    textInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(query(preview, '[data-testid="lab-preview-heading"]').textContent?.trim()).toBe(
      'Título personalizado',
    );

    const selects = Array.from(element.querySelectorAll('select')) as HTMLSelectElement[];
    const filterSelect = selects[1];
    const expectedActive = demoScenarios[0].data.items.filter(
      (item) => item.status === 'active',
    ).length;
    filterSelect.value = 'active';
    filterSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(query(preview, '[data-testid="lab-preview-count"]').textContent).toContain(
      `${expectedActive} elementos`,
    );
    expect(preview.querySelectorAll('li').length).toBe(expectedActive);
  });

  it('funciona en ambos locales y no realiza llamadas de red', async () => {
    const fetchSpy = spyOn(window, 'fetch');
    const fixture = await createLabPage();
    const i18n = TestBed.inject(VitralI18nService);
    const element = fixture.nativeElement as HTMLElement;

    i18n.setLocale('en');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const preview = query<HTMLElement>(element, 'app-lab-preview');
    const scenarioSelect = query<HTMLSelectElement>(element, 'select');
    expect(scenarioSelect.options[0].textContent?.trim()).toBe(demoScenarios[0].title.en);
    expect(query(preview, '[data-testid="lab-preview-heading"]').textContent?.trim()).toBe(
      SITE_CONTENT.en.pages.lab.preview.title,
    );
    expect(query(preview, '[data-testid="lab-preview-count"]').textContent?.trim()).toBe(
      '6 items in the scenario',
    );
    expect(preview.textContent).toContain('Scenario state: Ready');
    expect(element.textContent).toContain('Show counter');

    scenarioSelect.value = 'many-items';
    scenarioSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(query(preview, '[data-testid="lab-preview-count"]').textContent).toContain('50 items');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
