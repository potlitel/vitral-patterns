import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { VitralIcon } from '@vitral/patterns/foundation';
import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import {
  VitralMultiSelect,
  type VitralMultiSelectItem,
  type VitralMultiSelectValue,
} from './vitral-multi-select';

const DEFAULT_ITEMS: readonly VitralMultiSelectItem[] = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
  { id: 'c', name: 'Gamma' },
];

@Component({
  selector: 'vitral-multi-select-default-host',
  imports: [VitralMultiSelect, ReactiveFormsModule],
  template: `
    <vitral-multi-select
      [items]="items()"
      [formControl]="control"
      (selectionChange)="emissions.push($event)"
    />
  `,
})
class DefaultHostComponent {
  readonly items = signal<readonly VitralMultiSelectItem[]>(DEFAULT_ITEMS);
  readonly control = new FormControl<VitralMultiSelectValue[]>([], { nonNullable: true });
  readonly emissions: VitralMultiSelectValue[][] = [];
}

@Component({
  selector: 'vitral-multi-select-configured-host',
  imports: [VitralMultiSelect, ReactiveFormsModule],
  template: `
    <vitral-multi-select
      [items]="items()"
      [bindLabel]="bindLabel()"
      [bindValue]="bindValue()"
      [placeholder]="placeholder()"
      [ariaLabel]="ariaLabel()"
      [formControl]="control"
      (selectionChange)="emissions.push($event)"
    />
  `,
})
class ConfiguredHostComponent {
  readonly items = signal<readonly VitralMultiSelectItem[]>(DEFAULT_ITEMS);
  readonly bindLabel = signal('name');
  readonly bindValue = signal('id');
  readonly placeholder = signal<string | undefined>(undefined);
  readonly ariaLabel = signal<string | undefined>('Ciudades');
  readonly control = new FormControl<VitralMultiSelectValue[]>([], { nonNullable: true });
  readonly emissions: VitralMultiSelectValue[][] = [];
}

describe('VitralMultiSelect', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultHostComponent, ConfiguredHostComponent],
      providers: [provideVitralI18n()],
    }).compileComponents();
  });

  afterEach(() => {
    document.querySelectorAll('[data-testid="outside-target"]').forEach((node) => node.remove());
  });

  async function createFixture<T extends DefaultHostComponent | ConfiguredHostComponent>(
    type: new () => T,
  ): Promise<{
    fixture: ComponentFixture<T>;
    element: HTMLElement;
    host: T;
  }> {
    const fixture = TestBed.createComponent(type);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return {
      fixture,
      element: fixture.nativeElement as HTMLElement,
      host: fixture.componentInstance,
    };
  }

  function triggerOf(element: HTMLElement): HTMLButtonElement {
    const trigger = element.querySelector<HTMLButtonElement>('button[aria-haspopup="listbox"]');
    if (!trigger) {
      throw new Error('No se encontró el trigger del multi-select');
    }
    return trigger;
  }

  function searchOf(element: HTMLElement): HTMLInputElement | null {
    return element.querySelector<HTMLInputElement>('input[type="search"]');
  }

  async function openPanel<T extends DefaultHostComponent | ConfiguredHostComponent>(
    fixture: ComponentFixture<T>,
    element: HTMLElement,
  ): Promise<HTMLInputElement> {
    triggerOf(element).click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const search = searchOf(element);
    if (!search) {
      throw new Error('No se encontró el buscador del panel');
    }
    return search;
  }

  function optionLabels(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('[role="option"]')).map(
      (option) => option.textContent?.trim() ?? '',
    );
  }

  function optionsOf(element: HTMLElement): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>('[role="option"]'));
  }

  function selectOption(element: HTMLElement, index: number): void {
    const option = optionsOf(element)[index];
    if (!option) {
      throw new Error(`No se encontró la opción ${index}`);
    }
    option.click();
  }

  function chipLabels(element: HTMLElement): string[] {
    return Array.from(
      element.querySelectorAll<HTMLElement>('span.rounded-full.bg-primary'),
    ).map((chip) => chip.textContent?.trim() ?? '');
  }

  function removeButtonOf(element: HTMLElement, label: string): HTMLButtonElement | null {
    return element.querySelector<HTMLButtonElement>(`button[aria-label="Quitar ${label}"]`);
  }

  function componentOf(fixture: ComponentFixture<unknown>): VitralMultiSelect {
    const debugElement = fixture.debugElement.query(By.directive(VitralMultiSelect));
    if (!debugElement) {
      throw new Error('No se encontró el componente VitralMultiSelect');
    }
    return debugElement.componentInstance as VitralMultiSelect;
  }

  it('usa bindings por defecto, muestra el placeholder traducido y emite valores tipados', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    const trigger = triggerOf(element);

    expect(trigger.textContent?.trim()).toBe('Seleccionar');
    expect(optionsOf(element).length).toBe(0);

    await openPanel(fixture, element);
    expect(optionLabels(element)).toEqual(['Alpha', 'Beta', 'Gamma']);

    selectOption(element, 0);
    fixture.detectChanges();
    expect(host.control.value).toEqual(['a']);
    expect(host.emissions).toEqual([['a']]);
    expect(host.control.value).toBe(host.emissions[0]);
    expect(trigger.textContent?.trim()).toBe('1 seleccionados');
  });

  it('respeta bindLabel, bindValue, placeholder y ariaLabel personalizados', async () => {
    const { fixture, element, host } = await createFixture(ConfiguredHostComponent);
    host.items.set([
      { clave: 7, etiqueta: 'Siete' },
      { clave: 8, etiqueta: 'Ocho' },
    ]);
    host.bindLabel.set('etiqueta');
    host.bindValue.set('clave');
    host.placeholder.set('Elegí opciones');
    host.ariaLabel.set('Opciones personalizadas');
    fixture.detectChanges();

    const trigger = triggerOf(element);
    expect(trigger.getAttribute('aria-label')).toContain('Opciones personalizadas');
    expect(trigger.getAttribute('aria-label')).toContain('Elegí opciones');
    expect(trigger.textContent?.trim()).toBe('Elegí opciones');

    await openPanel(fixture, element);
    expect(optionLabels(element)).toEqual(['Siete', 'Ocho']);
    selectOption(element, 1);
    expect(host.control.value).toEqual([8]);
    expect(host.emissions).toEqual([[8]]);
  });

  it('writeValue preselecciona, normaliza nulos y deduplica sin emitir cambios', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    const component = componentOf(fixture);

    host.control.setValue(['c', 'a']);
    fixture.detectChanges();

    expect(triggerOf(element).textContent?.trim()).toBe('2 seleccionados');
    expect(chipLabels(element)).toEqual(['Alpha', 'Gamma']);
    expect(host.emissions).toEqual([]);
    expect(host.control.touched).toBeFalse();

    await openPanel(fixture, element);
    expect(optionsOf(element)[0].getAttribute('aria-selected')).toBe('true');
    expect(optionsOf(element)[1].getAttribute('aria-selected')).toBe('false');
    expect(optionsOf(element)[2].getAttribute('aria-selected')).toBe('true');

    component.writeValue(['b', 'b', 'a']);
    component.writeValue(null);
    fixture.detectChanges();

    expect(chipLabels(element)).toEqual([]);
    expect(triggerOf(element).textContent?.trim()).toBe('Seleccionar');
    expect(host.emissions).toEqual([]);
  });

  it('selecciona, deselecciona y ordena los chips según items', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    await openPanel(fixture, element);

    selectOption(element, 2);
    fixture.detectChanges();
    selectOption(element, 0);
    fixture.detectChanges();

    expect(host.control.value).toEqual(['c', 'a']);
    expect(triggerOf(element).textContent?.trim()).toBe('2 seleccionados');
    expect(chipLabels(element)).toEqual(['Alpha', 'Gamma']);
    expect(host.emissions.at(-1)).toEqual(['c', 'a']);
    expect(host.emissions.at(-1)).toBe(host.control.value);

    selectOption(element, 0);
    fixture.detectChanges();
    expect(host.control.value).toEqual(['c']);
    expect(triggerOf(element).textContent?.trim()).toBe('1 seleccionados');
    expect(host.emissions.at(-1)).toEqual(['c']);
  });

  it('quita una selección desde el chip y actualiza contador y emisión', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    host.control.setValue(['a', 'b']);
    fixture.detectChanges();
    const fixtureWithPanel = fixture;
    await openPanel(fixtureWithPanel, element);

    const removeButton = removeButtonOf(element, 'Alpha');
    expect(removeButton).not.toBeNull();
    removeButton?.click();
    fixture.detectChanges();

    expect(host.control.value).toEqual(['b']);
    expect(host.emissions).toEqual([['b']]);
    expect(chipLabels(element)).toEqual(['Beta']);
    expect(triggerOf(element).textContent?.trim()).toBe('1 seleccionados');
  });

  it('filtra por label sin distinguir mayúsculas y muestra el estado sin resultados', async () => {
    const { fixture, element } = await createFixture(DefaultHostComponent);
    const search = await openPanel(fixture, element);

    search.value = 'ALP';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(optionLabels(element)).toEqual(['Alpha']);
    expect(element.querySelector('[role="option"]')).not.toBeNull();

    search.value = 'zzz';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(optionsOf(element).length).toBe(0);
    expect(element.textContent).toContain('No se encontraron elementos');
  });

  it('muestra el estado sin resultados con items vacíos y sin excepciones', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    host.items.set([]);
    fixture.detectChanges();

    const search = await openPanel(fixture, element);
    expect(search).toBeTruthy();
    expect(optionsOf(element).length).toBe(0);
    expect(element.textContent).toContain('No se encontraron elementos');
  });

  it('limpia la búsqueda al cerrar y al reabrir muestra todos los items', async () => {
    const { fixture, element } = await createFixture(DefaultHostComponent);
    const search = await openPanel(fixture, element);

    search.value = 'gam';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(optionLabels(element)).toEqual(['Gamma']);

    triggerOf(element).click();
    fixture.detectChanges();
    expect(searchOf(element)).toBeNull();

    const reopened = await openPanel(fixture, element);
    expect(reopened.value).toBe('');
    expect(optionLabels(element)).toEqual(['Alpha', 'Beta', 'Gamma']);
  });

  it('marca el control como tocado al cerrar el panel y al perder foco externo', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    await openPanel(fixture, element);
    triggerOf(element).click();
    fixture.detectChanges();

    expect(host.control.touched).toBeTrue();

    const secondFixture = await createFixture(DefaultHostComponent);
    const outside = document.createElement('button');
    outside.dataset['testid'] = 'outside-target';
    document.body.appendChild(outside);
    const hostElement = secondFixture.element.querySelector('vitral-multi-select') as HTMLElement;

    hostElement.dispatchEvent(new FocusEvent('focusout', { relatedTarget: outside, bubbles: true }));
    secondFixture.fixture.detectChanges();
    expect(secondFixture.host.control.touched).toBeTrue();

    void secondFixture.fixture;
    void element;
  });

  it('bloquea toda interacción cuando el control está deshabilitado y vuelve a operar al rehabilitarse', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    host.control.setValue(['a']);
    host.control.disable();
    fixture.detectChanges();

    const trigger = triggerOf(element);
    expect(trigger.disabled).toBeTrue();
    trigger.click();
    fixture.detectChanges();
    expect(searchOf(element)).toBeNull();

    const removeButton = removeButtonOf(element, 'Alpha');
    expect(removeButton?.disabled).toBeTrue();
    removeButton?.click();
    fixture.detectChanges();
    expect(host.control.value).toEqual(['a']);
    expect(host.emissions).toEqual([]);

    host.control.enable();
    fixture.detectChanges();
    expect(trigger.disabled).toBeFalse();
    expect(host.control.value).toEqual(['a']);

    await openPanel(fixture, element);
    selectOption(element, 1);
    fixture.detectChanges();
    expect(host.control.value).toEqual(['a', 'b']);
  });

  it('cierra el panel abierto al deshabilitar el control', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    await openPanel(fixture, element);

    host.control.disable();
    fixture.detectChanges();

    expect(searchOf(element)).toBeNull();
  });

  it('expone los atributos ARIA del trigger, listbox, búsqueda, opciones y quitar', async () => {
    const { fixture, element, host } = await createFixture(ConfiguredHostComponent);
    host.control.setValue(['a']);
    fixture.detectChanges();

    const trigger = triggerOf(element);
    const listboxId = trigger.getAttribute('aria-controls');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(listboxId).toBeTruthy();
    expect(trigger.getAttribute('aria-label')).toContain('Ciudades');
    expect(trigger.getAttribute('aria-label')).toContain('1 seleccionados');

    const search = await openPanel(fixture, element);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const listbox = element.querySelector(`#${listboxId}`);
    expect(listbox?.getAttribute('role')).toBe('listbox');
    expect(listbox?.getAttribute('aria-multiselectable')).toBe('true');
    expect(listbox?.getAttribute('aria-label')).toBe('Opciones');

    const options = optionsOf(element);
    expect(options.every((option) => option.getAttribute('role') === 'option')).toBeTrue();
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    expect(options[1].getAttribute('aria-selected')).toBe('false');

    expect(search.getAttribute('aria-label')).toBe('Buscar');
    expect(search.getAttribute('aria-controls')).toBe(listboxId);
    expect(search.getAttribute('aria-activedescendant')).toBeNull();

    const removeButton = removeButtonOf(element, 'Alpha');
    expect(removeButton?.getAttribute('aria-label')).toBe('Quitar Alpha');

    const icons = fixture.debugElement
      .queryAll(By.directive(VitralIcon))
      .map((icon) => icon.componentInstance as VitralIcon);
    expect(icons.map((icon) => icon.name())).toContain('chevronUp');
    expect(icons.map((icon) => icon.name())).toContain('check');
    expect(icons.map((icon) => icon.name())).toContain('x');
    for (const iconElement of Array.from(element.querySelectorAll('vitral-icon'))) {
      expect(iconElement.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('abre con teclado, navega con flechas, alterna con Enter/Espacio y cierra con Escape devolviendo el foco', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    const trigger = triggerOf(element);
    trigger.focus();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const search = searchOf(element);
    expect(search).not.toBeNull();
    expect(document.activeElement).toBe(search);

    search?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    const options = optionsOf(element);
    expect(options[0].classList.contains('bg-accent')).toBeTrue();
    expect(search?.getAttribute('aria-activedescendant')).toBe(options[0].id);

    search?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(host.control.value).toEqual(['a']);
    expect(searchOf(element)).not.toBeNull();
    expect(optionsOf(element)[0].getAttribute('aria-selected')).toBe('true');

    search?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    search?.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(host.control.value).toEqual(['a', 'b']);

    search?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(search?.getAttribute('aria-activedescendant')).toBe(optionsOf(element)[0].id);

    const tabEvent = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    search?.dispatchEvent(tabEvent);
    fixture.detectChanges();
    expect(tabEvent.defaultPrevented).toBeFalse();
    expect(searchOf(element)).not.toBeNull();

    search?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();

    expect(searchOf(element)).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(host.control.touched).toBeTrue();
  });

  it('abre con ArrowDown y ArrowUp desde el trigger y enfoca la búsqueda', async () => {
    const { fixture, element } = await createFixture(DefaultHostComponent);
    const trigger = triggerOf(element);

    for (const key of ['ArrowDown', 'ArrowUp', ' ']) {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(searchOf(element)).not.toBeNull();
      expect(document.activeElement).toBe(searchOf(element));

      trigger.focus();
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();
      expect(searchOf(element)).toBeNull();
      trigger.focus();
    }
  });

  it('cierra al hacer click fuera y conserva las selecciones', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    const search = await openPanel(fixture, element);
    search.value = 'a';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    selectOption(element, 0);
    fixture.detectChanges();

    const outside = document.createElement('button');
    outside.dataset['testid'] = 'outside-target';
    document.body.appendChild(outside);
    outside.focus();
    outside.click();
    fixture.detectChanges();

    expect(searchOf(element)).toBeNull();
    expect(host.control.value).toEqual(['a']);
    expect(chipLabels(element)).toEqual(['Alpha']);
  });

  it('cierra cuando el foco se va fuera del componente', async () => {
    const { fixture, element } = await createFixture(DefaultHostComponent);
    await openPanel(fixture, element);
    const outside = document.createElement('button');
    outside.dataset['testid'] = 'outside-target';
    document.body.appendChild(outside);
    const hostElement = element.querySelector('vitral-multi-select') as HTMLElement;

    hostElement.dispatchEvent(new FocusEvent('focusout', { relatedTarget: outside, bubbles: true }));
    fixture.detectChanges();

    expect(searchOf(element)).toBeNull();
  });

  it('reacciona al cambio de locale sin recargar en textos visibles y accesibles', async () => {
    const { fixture, element, host } = await createFixture(ConfiguredHostComponent);
    const i18n = TestBed.inject(VitralI18nService);
    host.control.setValue(['a']);
    fixture.detectChanges();

    expect(triggerOf(element).textContent?.trim()).toBe('1 seleccionados');
    expect(removeButtonOf(element, 'Alpha')?.getAttribute('aria-label')).toBe('Quitar Alpha');

    const search = await openPanel(fixture, element);
    expect(search.getAttribute('aria-label')).toBe('Buscar');

    search.value = 'zzz';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.textContent).toContain('No se encontraron elementos');

    i18n.setLocale('en');
    fixture.detectChanges();

    expect(triggerOf(element).textContent?.trim()).toBe('1 selected');
    expect(searchOf(element)?.getAttribute('aria-label')).toBe('Search');
    expect(element.textContent).toContain('No items found');
    expect(element.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe('Options');
    const removeButton = element.querySelector<HTMLButtonElement>('button[aria-label="Remove Alpha"]');
    expect(removeButton).not.toBeNull();
    expect(element.textContent).not.toContain('TEXT.');

    triggerOf(element).click();
    fixture.detectChanges();
    expect(searchOf(element)).toBeNull();
    expect(triggerOf(element).textContent?.trim()).toBe('1 selected');

    element.querySelector<HTMLButtonElement>('button[aria-label="Remove Alpha"]')?.click();
    fixture.detectChanges();
    expect(triggerOf(element).textContent?.trim()).toBe('Select');
  });

  it('aplica las clases semánticas estáticas de foundation en template', async () => {
    const { fixture, element, host } = await createFixture(DefaultHostComponent);
    host.control.setValue(['a']);
    fixture.detectChanges();

    const root = element.querySelector<HTMLElement>('div.relative.w-full');
    expect(root).not.toBeNull();

    const trigger = triggerOf(element);
    expect(trigger.classList.contains('border-input')).toBeTrue();
    expect(trigger.classList.contains('bg-background')).toBeTrue();
    expect(trigger.classList.contains('focus-visible:ring-ring')).toBeTrue();

    await openPanel(fixture, element);
    const panel = element.querySelector<HTMLElement>('.absolute.z-50');
    expect(panel?.classList.contains('bg-popover')).toBeTrue();
    expect(panel?.classList.contains('border-border')).toBeTrue();
    expect(panel?.classList.contains('shadow-lg')).toBeTrue();
    expect(panel?.classList.contains('max-h-60')).toBeTrue();
    expect(panel?.classList.contains('w-full')).toBeTrue();

    const option = optionsOf(element)[0];
    expect(option.classList.contains('hover:bg-muted')).toBeTrue();
    expect(option.classList.contains('bg-accent')).toBeTrue();
    expect(option.classList.contains('text-accent-foreground')).toBeTrue();

    const chip = element.querySelector<HTMLElement>('.rounded-full.bg-primary');
    expect(chip?.classList.contains('text-primary-foreground')).toBeTrue();

    const search = searchOf(element);
    search!.value = 'zzz';
    search!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const empty = Array.from(element.querySelectorAll('p')).find((node) =>
      node.textContent?.includes('No se encontraron elementos'),
    );
    expect(empty?.classList.contains('text-muted-foreground')).toBeTrue();
  });
});
