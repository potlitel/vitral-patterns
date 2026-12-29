import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  VitralMultiSelect,
  type VitralMultiSelectValue,
} from '@vitral/patterns';
import { provideVitralI18n } from '@vitral/patterns/i18n';

@Component({
  selector: 'app-multi-select-theme-host',
  imports: [VitralMultiSelect, ReactiveFormsModule],
  template: `
    <vitral-multi-select
      [items]="items"
      [formControl]="control"
      ariaLabel="Selección de prueba"
    />
  `,
})
class MultiSelectThemeHost {
  readonly items = [
    { id: 'a', name: 'Alpha' },
    { id: 'b', name: 'Beta' },
  ];
  readonly control = new FormControl<VitralMultiSelectValue[]>(['a'], { nonNullable: true });
}

describe('VitralMultiSelect con tokens de foundation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultiSelectThemeHost],
      providers: [provideVitralI18n()],
    }).compileComponents();
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
  });

  it('cambia la apariencia al activar la clase dark en la raíz sin recompilar estilos', () => {
    const fixture = TestBed.createComponent(MultiSelectThemeHost);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const trigger = element.querySelector<HTMLButtonElement>('button[aria-haspopup="listbox"]');
    const chip = element.querySelector<HTMLElement>('span.rounded-full.bg-primary');
    expect(trigger).not.toBeNull();
    expect(chip).not.toBeNull();

    const lightTrigger = getComputedStyle(trigger as HTMLButtonElement).backgroundColor;
    const lightChip = getComputedStyle(chip as HTMLElement).backgroundColor;
    const lightToken = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();

    document.documentElement.classList.add('dark');
    fixture.detectChanges();

    const darkTrigger = getComputedStyle(trigger as HTMLButtonElement).backgroundColor;
    const darkChip = getComputedStyle(chip as HTMLElement).backgroundColor;
    const darkToken = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();

    expect(darkToken).not.toBe(lightToken);
    expect(darkTrigger).not.toBe(lightTrigger);
    expect(darkChip).not.toBe(lightChip);
  });
});
