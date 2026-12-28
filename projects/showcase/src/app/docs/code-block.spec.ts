import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { CodeBlockComponent } from './code-block';
import type { CodeSnippet } from './pattern-doc.model';

describe('CodeBlockComponent', () => {
  const snippet: CodeSnippet = {
    id: 'demo-snippet',
    language: 'ts',
    title: 'Ejemplo',
    code: "const html = '<img src=x onerror=\"alert(1)\">';",
  };
  let originalClipboardDescriptor: PropertyDescriptor | undefined;

  beforeEach(async () => {
    originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    await TestBed.configureTestingModule({
      imports: [CodeBlockComponent],
      providers: [provideVitralI18n()],
    }).compileComponents();
  });

  afterEach(() => {
    if (originalClipboardDescriptor) {
      Object.defineProperty(navigator, 'clipboard', originalClipboardDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  function setClipboard(value: unknown): void {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value,
    });
  }

  function createBlock(): ComponentFixture<CodeBlockComponent> {
    const fixture = TestBed.createComponent(CodeBlockComponent);
    fixture.componentRef.setInput('snippet', snippet);
    fixture.detectChanges();
    return fixture;
  }

  function copyButton(element: HTMLElement): HTMLButtonElement {
    const button = element.querySelector('button');
    if (!button) {
      throw new Error('No se encontró el botón de copiar');
    }
    return button;
  }

  function liveRegion(element: HTMLElement): HTMLElement {
    const region = element.querySelector('[aria-live="polite"]');
    if (!region) {
      throw new Error('No se encontró la región aria-live');
    }
    return region as HTMLElement;
  }

  it('renderiza el código escapado, el título y un botón con nombre accesible', () => {
    const fixture = createBlock();
    const element = fixture.nativeElement as HTMLElement;
    const code = element.querySelector('pre code') as HTMLElement;

    expect(code.textContent).toBe(snippet.code);
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('figcaption')?.textContent?.trim()).toBe(snippet.title);
    expect(element.textContent).toContain(snippet.language);
    expect(code.className).toContain('select-text');
    expect(copyButton(element).getAttribute('aria-label')).toBe(
      SITE_CONTENT.es.codeBlock.copyAction,
    );
    expect(liveRegion(element).getAttribute('aria-live')).toBe('polite');
  });

  it('copia el código exacto con Clipboard API y anuncia éxito en aria-live', async () => {
    const writeText = jasmine.createSpy('writeText').and.resolveTo();
    setClipboard({ writeText });
    const fixture = createBlock();
    const element = fixture.nativeElement as HTMLElement;
    const button = copyButton(element);

    button.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledOnceWith(snippet.code);
    expect(liveRegion(element).textContent).toContain(
      SITE_CONTENT.es.codeBlock.copiedMessage,
    );
    expect(button.textContent).toContain(SITE_CONTENT.es.codeBlock.copiedLabel);
    expect(button.disabled).toBeFalse();
  });

  it('maneja el rechazo de la promesa sin excepción y anuncia error accesible', async () => {
    const writeText = jasmine
      .createSpy('writeText')
      .and.rejectWith(new Error('permiso denegado'));
    setClipboard({ writeText });
    const fixture = createBlock();
    const element = fixture.nativeElement as HTMLElement;
    const button = copyButton(element);

    expect(() => button.click()).not.toThrow();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(liveRegion(element).textContent).toContain(SITE_CONTENT.es.codeBlock.errorMessage);
    expect(element.textContent).toContain(SITE_CONTENT.es.codeBlock.errorMessage);
    expect(element.querySelector('pre code')?.textContent).toBe(snippet.code);
    expect(button.disabled).toBeFalse();
  });

  it('maneja la ausencia de Clipboard API sin excepción y deja el código seleccionable', () => {
    setClipboard(undefined);
    const fixture = createBlock();
    const element = fixture.nativeElement as HTMLElement;
    const button = copyButton(element);

    expect(() => button.click()).not.toThrow();
    fixture.detectChanges();

    expect(liveRegion(element).textContent).toContain(SITE_CONTENT.es.codeBlock.errorMessage);
    expect(element.textContent).toContain(SITE_CONTENT.es.codeBlock.errorMessage);
    const code = element.querySelector('pre code') as HTMLElement;
    expect(code.textContent).toBe(snippet.code);
    expect(code.className).toContain('select-text');
  });

  it('actualiza el nombre accesible y los mensajes al cambiar de idioma', async () => {
    const writeText = jasmine.createSpy('writeText').and.resolveTo();
    setClipboard({ writeText });
    const fixture = createBlock();
    const i18n = TestBed.inject(VitralI18nService);
    const element = fixture.nativeElement as HTMLElement;

    i18n.setLocale('en');
    fixture.detectChanges();

    const button = copyButton(element);
    expect(button.getAttribute('aria-label')).toBe(SITE_CONTENT.en.codeBlock.copyAction);
    expect(button.textContent).toContain(SITE_CONTENT.en.codeBlock.copyLabel);

    button.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(liveRegion(element).textContent).toContain(SITE_CONTENT.en.codeBlock.copiedMessage);
  });
});
