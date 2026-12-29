import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  multiSelectScenarios,
  type MultiSelectScenarioData,
  type VitralScenario,
} from '@vitral/fixtures';
import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { MultiSelectPreviewComponent } from './multi-select-preview';
import type { PlaygroundControlValue } from './pattern-doc.model';

function scenario(id: string): VitralScenario<MultiSelectScenarioData> {
  const found = multiSelectScenarios.find((item) => item.id === id);

  if (!found) {
    throw new Error(`Escenario desconocido: ${id}`);
  }

  return found;
}

describe('MultiSelectPreviewComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultiSelectPreviewComponent],
      providers: [provideVitralI18n()],
    }).compileComponents();
  });

  async function createPreview(
    scenarioId = 'basic',
    controls: Record<string, PlaygroundControlValue> = {
      disabled: false,
      placeholder: '',
    },
  ): Promise<{
    fixture: ComponentFixture<MultiSelectPreviewComponent>;
    element: HTMLElement;
  }> {
    const fixture = TestBed.createComponent(MultiSelectPreviewComponent);
    fixture.componentRef.setInput('scenario', scenario(scenarioId));
    fixture.componentRef.setInput('controls', controls);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  async function flush(fixture: ComponentFixture<MultiSelectPreviewComponent>): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function triggerOf(element: HTMLElement): HTMLButtonElement {
    const trigger = element.querySelector<HTMLButtonElement>(
      'button[aria-haspopup="listbox"]',
    );

    if (!trigger) {
      throw new Error('No se encontró el trigger del pattern');
    }

    return trigger;
  }

  function textOf(element: HTMLElement, testId: string): string {
    return element.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? '';
  }

  function selectionOf(element: HTMLElement): string {
    return textOf(element, 'multi-select-selection');
  }

  function itemsOf(element: HTMLElement): string {
    return textOf(element, 'multi-select-items');
  }

  it('renderiza la cabecera, el campo, la inspección y el estado inicial en español', async () => {
    const { element } = await createPreview();
    const basic = scenario('basic');
    const texts = SITE_CONTENT.es.previews.multiSelect;

    expect(element.textContent).toContain(texts.title);
    expect(element.textContent).toContain(texts.subtitle);
    expect(textOf(element, 'multi-select-scenario')).toBe(basic.title.es);
    expect(itemsOf(element)).toBe('6');
    expect(element.textContent).toContain(texts.itemsUnit);
    expect(selectionOf(element)).toBe('[]');
    expect(triggerOf(element).textContent?.trim()).toBe('Seleccionar');
    expect(triggerOf(element).getAttribute('aria-label')).toContain(texts.fieldLabel);
    expect(textOf(element, 'multi-select-status')).toBe(texts.statusActive);
    expect(element.querySelector('[data-testid="multi-select-disabled-notice"]')).toBeNull();
    expect(textOf(element, 'multi-select-selected-count')).toBe('0 de 6 seleccionados');
    expect(textOf(element, 'multi-select-selected-empty')).toBe(texts.selectedEmpty);
    expect(textOf(element, 'multi-select-events-count')).toBe('Emitidos: 0');
    expect(textOf(element, 'multi-select-events-empty')).toBe(texts.eventsEmpty);
    expect(textOf(element, 'multi-select-dataset-note')).toBe(texts.datasetNote);
    expect(element.textContent).toContain(texts.keyboardNavigate);
    expect(element.textContent).toContain(texts.keyboardSelect);
    expect(element.textContent).toContain(texts.keyboardClose);
    expect(element.textContent).toContain(texts.keyboardSearch);
  });

  it('actualiza ítems, selección, contador y avisos al cambiar de escenario', async () => {
    const { fixture, element } = await createPreview();
    const texts = SITE_CONTENT.es.previews.multiSelect;
    const preselected = scenario('preselected');

    fixture.componentRef.setInput('scenario', preselected);
    await flush(fixture);

    expect(textOf(element, 'multi-select-scenario')).toBe(preselected.title.es);
    expect(itemsOf(element)).toBe('6');
    expect(selectionOf(element)).toBe(JSON.stringify(preselected.data.selectedValues));
    expect(triggerOf(element).textContent?.trim()).toBe('2 seleccionados');
    expect(element.querySelectorAll('span.rounded-full button').length).toBe(2);
    expect(textOf(element, 'multi-select-selected-count')).toBe('2 de 6 seleccionados');
    const selectedNames = textOf(element, 'multi-select-selected-names');
    for (const item of preselected.data.items.slice(0, 2)) {
      expect(selectedNames).toContain(item.name);
    }

    fixture.componentRef.setInput('scenario', scenario('many-items'));
    await flush(fixture);

    expect(itemsOf(element)).toBe('50');
    expect(selectionOf(element)).toBe('[]');
    expect(triggerOf(element).textContent?.trim()).toBe('Seleccionar');
    expect(textOf(element, 'multi-select-selected-count')).toBe('0 de 50 seleccionados');
    expect(textOf(element, 'multi-select-events-count')).toBe('Emitidos: 0');

    fixture.componentRef.setInput('scenario', scenario('empty'));
    await flush(fixture);

    expect(itemsOf(element)).toBe('0');
    expect(textOf(element, 'multi-select-scenario')).toBe(scenario('empty').title.es);
    expect(textOf(element, 'multi-select-selected-count')).toBe('0 de 0 seleccionados');
    expect(textOf(element, 'multi-select-selected-empty')).toBe(texts.selectedEmpty);
    expect(textOf(element, 'multi-select-empty-dataset')).toBe(texts.emptyDatasetNotice);
  });

  it('refleja la selección y cada evento en la inspección y en el FormControl', async () => {
    const { fixture, element } = await createPreview();
    const firstItem = scenario('basic').data.items[0];

    triggerOf(element).click();
    await flush(fixture);

    const firstOption = element.querySelector<HTMLElement>('[role="option"]');
    expect(firstOption).not.toBeNull();
    firstOption?.click();
    await flush(fixture);

    expect(fixture.componentInstance.control.value).toEqual([firstItem.id]);
    expect(selectionOf(element)).toBe(JSON.stringify([firstItem.id]));
    expect(triggerOf(element).textContent?.trim()).toBe('1 seleccionados');
    expect(textOf(element, 'multi-select-selected-count')).toBe('1 de 6 seleccionados');
    expect(textOf(element, 'multi-select-selected-names')).toContain(firstItem.name);
    expect(textOf(element, 'multi-select-events-count')).toBe('Emitidos: 1');
    const eventsAfterSelect = element.querySelectorAll('[data-testid="multi-select-event"]');
    expect(eventsAfterSelect).toHaveSize(1);
    expect(eventsAfterSelect[0].textContent).toContain('Evento #1');
    expect(eventsAfterSelect[0].textContent).toContain(JSON.stringify([firstItem.id]));

    const removeButton = element.querySelector<HTMLButtonElement>('span.rounded-full button');
    removeButton?.click();
    await flush(fixture);

    expect(fixture.componentInstance.control.value).toEqual([]);
    expect(selectionOf(element)).toBe('[]');
    expect(triggerOf(element).textContent?.trim()).toBe('Seleccionar');
    expect(textOf(element, 'multi-select-selected-empty')).toBe(
      SITE_CONTENT.es.previews.multiSelect.selectedEmpty,
    );
    expect(textOf(element, 'multi-select-events-count')).toBe('Emitidos: 2');
    const eventsAfterRemove = element.querySelectorAll('[data-testid="multi-select-event"]');
    expect(eventsAfterRemove).toHaveSize(2);
    expect(eventsAfterRemove[1].textContent).toContain('Evento #2');
    expect(eventsAfterRemove[1].textContent).toContain('[]');
  });

  it('usa el placeholder personalizado cuando tiene texto y vuelve al default si se vacía', async () => {
    const { fixture, element } = await createPreview('basic', {
      disabled: false,
      placeholder: 'Elegí opciones',
    });

    expect(triggerOf(element).textContent?.trim()).toBe('Elegí opciones');

    fixture.componentRef.setInput('controls', { disabled: false, placeholder: '' });
    fixture.detectChanges();

    expect(triggerOf(element).textContent?.trim()).toBe('Seleccionar');
  });

  it('deshabilita y habilita el FormControl según el control disabled conservando la selección', async () => {
    const { fixture, element } = await createPreview('preselected', {
      disabled: true,
      placeholder: '',
    });
    const texts = SITE_CONTENT.es.previews.multiSelect;
    const preselectedValues = JSON.stringify(scenario('preselected').data.selectedValues);

    expect(triggerOf(element).disabled).toBeTrue();
    expect(textOf(element, 'multi-select-status')).toBe(texts.statusDisabled);
    expect(textOf(element, 'multi-select-disabled-notice')).toBe(texts.disabledNotice);
    expect(selectionOf(element)).toBe(preselectedValues);
    expect(textOf(element, 'multi-select-selected-count')).toBe('2 de 6 seleccionados');
    const removeButton = element.querySelector<HTMLButtonElement>(
      'span.rounded-full button',
    );
    expect(removeButton?.disabled).toBeTrue();

    fixture.componentRef.setInput('controls', { disabled: false, placeholder: '' });
    await flush(fixture);

    expect(triggerOf(element).disabled).toBeFalse();
    expect(textOf(element, 'multi-select-status')).toBe(texts.statusActive);
    expect(element.querySelector('[data-testid="multi-select-disabled-notice"]')).toBeNull();
    expect(selectionOf(element)).toBe(preselectedValues);

    triggerOf(element).click();
    await flush(fixture);
    expect(element.querySelector('[role="listbox"]')).not.toBeNull();
  });

  it('mantiene el estado deshabilitado y limpia la actividad al cambiar de escenario', async () => {
    const { fixture, element } = await createPreview('preselected', {
      disabled: true,
      placeholder: '',
    });

    fixture.componentRef.setInput('scenario', scenario('basic'));
    await flush(fixture);

    expect(triggerOf(element).disabled).toBeTrue();
    expect(textOf(element, 'multi-select-status')).toBe(
      SITE_CONTENT.es.previews.multiSelect.statusDisabled,
    );
    expect(textOf(element, 'multi-select-disabled-notice')).toBe(
      SITE_CONTENT.es.previews.multiSelect.disabledNotice,
    );
    expect(selectionOf(element)).toBe('[]');
    expect(itemsOf(element)).toBe('6');
    expect(textOf(element, 'multi-select-events-count')).toBe('Emitidos: 0');
  });

  it('localiza cabecera, estados, controles e i18n del pattern al cambiar el locale', async () => {
    const { fixture, element } = await createPreview();
    const i18n = TestBed.inject(VitralI18nService);
    const texts = SITE_CONTENT.en.previews.multiSelect;

    i18n.setLocale('en');
    await flush(fixture);

    expect(element.textContent).toContain(texts.title);
    expect(element.textContent).toContain(texts.subtitle);
    expect(textOf(element, 'multi-select-scenario')).toBe('Basic');
    expect(textOf(element, 'multi-select-status')).toBe(texts.statusActive);
    expect(textOf(element, 'multi-select-selected-count')).toBe('0 of 6 selected');
    expect(textOf(element, 'multi-select-events-count')).toBe('Emitted: 0');
    expect(element.textContent).toContain(texts.datasetNote);
    expect(triggerOf(element).textContent?.trim()).toBe('Select');
    expect(triggerOf(element).getAttribute('aria-label')).toContain(texts.fieldLabel);

    triggerOf(element).click();
    await flush(fixture);

    expect(element.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe('Options');
    expect(
      element.querySelector('input[type="search"]')?.getAttribute('placeholder'),
    ).toBe('Search');
  });
});
