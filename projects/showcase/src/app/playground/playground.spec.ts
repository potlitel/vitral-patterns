import { TestBed } from '@angular/core/testing';

import { demoScenarios, type VitralScenarioCollection } from '@vitral/fixtures';
import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { SamplePatternPreviewComponent, createSamplePatternDoc } from '../testing/pattern-doc.fixture';
import { PlaygroundComponent } from './playground';

describe('PlaygroundComponent', () => {
  const sampleDoc = createSamplePatternDoc();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlaygroundComponent],
      providers: [provideVitralI18n()],
    }).compileComponents();
  });

  async function createPlayground(
    scenarios: VitralScenarioCollection<unknown> = demoScenarios,
  ) {
    const fixture = TestBed.createComponent(PlaygroundComponent);
    fixture.componentRef.setInput('scenarios', scenarios);
    fixture.componentRef.setInput('controls', sampleDoc.controls);
    fixture.componentRef.setInput('preview', SamplePatternPreviewComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('enumera los escenarios, muestra el primero y renderiza la preview con su datos', async () => {
    const fixture = await createPlayground();
    const element = fixture.nativeElement as HTMLElement;
    const scenarioSelect = element.querySelector('select') as HTMLSelectElement;
    const options = Array.from(scenarioSelect.options);

    expect(options.length).toBe(demoScenarios.length);
    expect(options.map((option) => option.value)).toEqual(
      demoScenarios.map((scenario) => scenario.id),
    );
    expect(scenarioSelect.value).toBe('basic');
    expect(options[0].textContent?.trim()).toBe(demoScenarios[0].title.es);
    expect(element.querySelector('[data-testid="playground-scenario-description"]')?.textContent).toContain(
      demoScenarios[0].description.es,
    );
    expect(element.querySelector('[data-testid="sample-scenario"]')?.textContent?.trim()).toBe(
      'basic',
    );
    expect(element.querySelector('[data-testid="sample-items"]')?.textContent?.trim()).toBe('6');
  });

  it('cambia la descripción y los datos de la preview al seleccionar otro escenario', async () => {
    const fixture = await createPlayground();
    const element = fixture.nativeElement as HTMLElement;
    const scenarioSelect = element.querySelector('select') as HTMLSelectElement;

    scenarioSelect.value = 'many-items';
    scenarioSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('[data-testid="playground-scenario-description"]')?.textContent).toContain(
      demoScenarios[4].description.es,
    );
    expect(element.querySelector('[data-testid="sample-scenario"]')?.textContent?.trim()).toBe(
      'many-items',
    );
    expect(element.querySelector('[data-testid="sample-items"]')?.textContent?.trim()).toBe('50');
  });

  it('actualiza la preview al cambiar controles booleanos, de texto y de selección', async () => {
    const fixture = await createPlayground();
    const element = fixture.nativeElement as HTMLElement;

    const checkbox = element.querySelector('input[type="checkbox"]') as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="sample-flag"]')?.textContent?.trim()).toBe('true');

    const textInput = element.querySelector('input[type="text"]') as HTMLInputElement;
    textInput.value = 'Nuevo valor';
    textInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="sample-title"]')?.textContent?.trim()).toBe(
      'Nuevo valor',
    );

    const selects = Array.from(element.querySelectorAll('select')) as HTMLSelectElement[];
    const controlSelect = selects[1];
    controlSelect.value = 'active';
    controlSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="sample-mode"]')?.textContent?.trim()).toBe('active');
  });

  it('localiza selector, descripción y controles al cambiar de idioma', async () => {
    const fixture = await createPlayground();
    const i18n = TestBed.inject(VitralI18nService);
    const element = fixture.nativeElement as HTMLElement;

    i18n.setLocale('en');
    fixture.detectChanges();

    const scenarioSelect = element.querySelector('select') as HTMLSelectElement;
    expect(scenarioSelect.options[4].textContent?.trim()).toBe(demoScenarios[4].title.en);
    expect(element.querySelector('[data-testid="playground-scenario-description"]')?.textContent).toContain(
      demoScenarios[0].description.en,
    );
    expect(element.textContent).toContain('Enable flag');
    expect(element.textContent).toContain(SITE_CONTENT.en.playground.previewTitle);
  });

  it('muestra un aviso accesible cuando no hay escenarios', async () => {
    const fixture = await createPlayground([]);
    const element = fixture.nativeElement as HTMLElement;

    const status = element.querySelector('[role="status"]');
    expect(status?.textContent).toContain(SITE_CONTENT.es.playground.noScenarios);
    expect(element.querySelector('[data-testid="playground-preview"]')).toBeNull();
  });
});
