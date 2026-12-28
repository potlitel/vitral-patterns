import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';

import { SITE_CONTENT } from '../content/site-content';
import { SiteShell } from './site-shell';

@Component({
  selector: 'app-shell-test-route',
  template: '<p>ruta de prueba</p>',
})
class ShellTestRouteComponent {}

describe('SiteShell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteShell],
      providers: [
        provideVitralI18n(),
        provideRouter([
          { path: '', component: ShellTestRouteComponent },
          { path: 'guia', component: ShellTestRouteComponent },
          { path: 'patterns', component: ShellTestRouteComponent },
          { path: 'laboratorio', component: ShellTestRouteComponent },
        ]),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
    const active = document.activeElement;
    if (active instanceof HTMLElement) {
      active.blur();
    }
  });

  it('expone landmarks, skip link primero y controles con nombre accesible', () => {
    const fixture = TestBed.createComponent(SiteShell);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('header')).not.toBeNull();
    const nav = element.querySelector('nav');
    expect(nav).not.toBeNull();
    expect(nav?.getAttribute('aria-label')).toBe(SITE_CONTENT.es.shell.primaryNavLabel);
    const main = element.querySelector('main#main-content');
    expect(main).not.toBeNull();
    expect(main?.getAttribute('tabindex')).toBe('-1');
    expect(element.querySelector('footer')).not.toBeNull();

    const focusable = Array.from(
      element.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
    );
    expect(focusable.length).toBeGreaterThan(0);
    expect(focusable[0].getAttribute('href')).toBe('#main-content');
    expect(focusable[0].textContent?.trim()).toBe(SITE_CONTENT.es.shell.skipToContent);
    expect(focusable[0].className).toContain('focus:not-sr-only');
    expect(focusable[0].className).toContain('focus-visible:ring');

    for (const control of focusable) {
      const accessibleName =
        control.getAttribute('aria-label')?.trim() ||
        control.textContent?.trim() ||
        '';
      expect(accessibleName.length)
        .withContext(`control sin nombre accesible: ${control.outerHTML}`)
        .toBeGreaterThan(0);
    }

    for (const button of Array.from(element.querySelectorAll('button'))) {
      expect(button.className).toContain('focus-visible:ring');
    }
  });

  it('el skip link lleva el foco al contenido principal', () => {
    const fixture = TestBed.createComponent(SiteShell);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const skipLink = element.querySelector('a[href="#main-content"]') as HTMLAnchorElement;
    const main = element.querySelector('main#main-content') as HTMLElement;

    skipLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(document.activeElement).toBe(main);
  });

  it('cambia el locale desde los controles accesibles y marca aria-pressed', () => {
    const fixture = TestBed.createComponent(SiteShell);
    const i18n = TestBed.inject(VitralI18nService);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const esButton = element.querySelector(
      'button[aria-label="Español"]',
    ) as HTMLButtonElement;
    const enButton = element.querySelector(
      'button[aria-label="English"]',
    ) as HTMLButtonElement;

    expect(esButton.getAttribute('aria-pressed')).toBe('true');
    expect(enButton.getAttribute('aria-pressed')).toBe('false');

    enButton.click();
    fixture.detectChanges();

    expect(i18n.locale()).toBe('en');
    expect(esButton.getAttribute('aria-pressed')).toBe('false');
    expect(enButton.getAttribute('aria-pressed')).toBe('true');
    expect(element.textContent).toContain(SITE_CONTENT.en.shell.nav.home);
    expect(element.textContent).toContain(SITE_CONTENT.en.shell.skipToContent);
  });

  it('el control de tema refleja aria-pressed, alterna .dark y actualiza tokens', () => {
    const fixture = TestBed.createComponent(SiteShell);
    fixture.detectChanges();
    const toggle = fixture.nativeElement.querySelector(
      'button[aria-label="' + SITE_CONTENT.es.shell.themeToggle + '"]',
    ) as HTMLButtonElement;
    const lightBackground = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();

    expect(toggle).not.toBeNull();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.classList.contains('dark')).toBeFalse();

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.classList.contains('dark')).toBeTrue();
    const darkBackground = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();
    expect(darkBackground).not.toBe(lightBackground);

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.classList.contains('dark')).toBeFalse();
  });

  it('marca el enlace activo con aria-current al navegar', async () => {
    const fixture = TestBed.createComponent(SiteShell);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    await router.navigateByUrl('/guia');
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const activeLinks = Array.from(element.querySelectorAll('a[aria-current="page"]'));
    expect(activeLinks.length).toBe(1);
    expect(activeLinks[0].textContent?.trim()).toBe(SITE_CONTENT.es.shell.nav.guide);
  });

  it('no roba foco en la navegación inicial y enfoca main en cambios posteriores', async () => {
    const fixture = TestBed.createComponent(SiteShell);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    await fixture.whenStable();
    const main = fixture.nativeElement.querySelector('main#main-content') as HTMLElement;

    await router.navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(document.activeElement).not.toBe(main);

    await router.navigateByUrl('/guia');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(document.activeElement).toBe(main);
  });
});
