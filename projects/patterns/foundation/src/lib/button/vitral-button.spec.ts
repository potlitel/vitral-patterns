import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  VitralButton,
  VitralButtonSize,
  VitralButtonType,
  VitralButtonVariant,
} from './vitral-button';

@Component({
  imports: [VitralButton],
  template: `
    <vitral-button
      [variant]="variant()"
      [size]="size()"
      [type]="type()"
      [disabled]="disabled()"
      [loading]="loading()"
      (click)="onClick()"
    >
      Guardar
    </vitral-button>
  `,
})
class ButtonHost {
  readonly variant = signal<VitralButtonVariant>('default');
  readonly size = signal<VitralButtonSize>('default');
  readonly type = signal<VitralButtonType>('button');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  clicks = 0;

  onClick(): void {
    this.clicks += 1;
  }
}

describe('VitralButton', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonHost],
    }).compileComponents();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    return { fixture, host: fixture.componentInstance, button };
  }

  it('aplica las clases semánticas de cada variante', () => {
    const { fixture, host, button } = createFixture();
    const expectedClasses: Record<VitralButtonVariant, string> = {
      default: 'bg-primary',
      secondary: 'bg-secondary',
      outline: 'border-input',
      ghost: 'hover:bg-accent',
      destructive: 'bg-destructive',
      link: 'underline-offset-4',
    };

    for (const [variant, expectedClass] of Object.entries(expectedClasses)) {
      host.variant.set(variant as VitralButtonVariant);
      fixture.detectChanges();
      expect(button.classList.contains(expectedClass))
        .withContext(`variante ${variant}`)
        .toBeTrue();
    }
  });

  it('aplica las clases semánticas de cada tamaño', () => {
    const { fixture, host, button } = createFixture();
    const expectedClasses: Record<VitralButtonSize, string> = {
      sm: 'h-8',
      default: 'h-10',
      lg: 'h-11',
      icon: 'w-10',
    };

    for (const [size, expectedClass] of Object.entries(expectedClasses)) {
      host.size.set(size as VitralButtonSize);
      fixture.detectChanges();
      expect(button.classList.contains(expectedClass)).withContext(`tamaño ${size}`).toBeTrue();
    }
  });

  it('usa type="button" por defecto, permite cambiarlo y proyecta el contenido', () => {
    const { fixture, host, button } = createFixture();

    expect(button.type).toBe('button');
    expect(button.textContent).toContain('Guardar');

    host.type.set('submit');
    fixture.detectChanges();
    expect(button.type).toBe('submit');
  });

  it('emite el click del botón cuando está operativo', () => {
    const { host, button } = createFixture();

    button.click();

    expect(host.clicks).toBe(1);
  });

  it('bloquea el click y marca el botón como deshabilitado', () => {
    const { fixture, host, button } = createFixture();

    host.disabled.set(true);
    fixture.detectChanges();

    expect(button.disabled).toBeTrue();
    button.click();
    expect(host.clicks).toBe(0);
  });

  it('muestra el icono de carga, bloquea la interacción y expone aria-busy', () => {
    const { fixture, host, button } = createFixture();

    host.loading.set(true);
    fixture.detectChanges();

    const spinner = button.querySelector('vitral-icon');
    expect(button.disabled).toBeTrue();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(spinner).not.toBeNull();
    expect(spinner?.classList.contains('animate-spin')).toBeTrue();
    expect(button.textContent).toContain('Guardar');

    button.click();
    expect(host.clicks).toBe(0);

    host.loading.set(false);
    fixture.detectChanges();
    expect(button.disabled).toBeFalse();
    expect(button.querySelector('vitral-icon')).toBeNull();
    expect(button.getAttribute('aria-busy')).toBeNull();
  });
});
