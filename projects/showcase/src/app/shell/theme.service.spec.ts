import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
  });

  it('inicia en tema claro sin la clase dark', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.isDark()).toBeFalse();
    expect(document.documentElement.classList.contains('dark')).toBeFalse();
  });

  it('alterna .dark y cambia los tokens computados de foundation', () => {
    const service = TestBed.inject(ThemeService);
    const lightBackground = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();

    service.toggle();

    expect(service.isDark()).toBeTrue();
    expect(document.documentElement.classList.contains('dark')).toBeTrue();
    const darkBackground = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();
    expect(darkBackground).not.toBe(lightBackground);
    expect(darkBackground.length).toBeGreaterThan(0);

    service.toggle();

    expect(service.isDark()).toBeFalse();
    expect(document.documentElement.classList.contains('dark')).toBeFalse();
  });

  it('permite fijar el tema con setDark sin recargar', () => {
    const service = TestBed.inject(ThemeService);

    service.setDark(true);
    expect(document.documentElement.classList.contains('dark')).toBeTrue();

    service.setDark(false);
    expect(document.documentElement.classList.contains('dark')).toBeFalse();
  });
});
