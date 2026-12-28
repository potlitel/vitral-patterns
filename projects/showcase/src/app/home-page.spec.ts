import { TestBed } from '@angular/core/testing';

import { demoScenarios } from '@vitral/fixtures';

import { HomePage } from './home-page';

describe('HomePage', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
  });

  async function createFixture() {
    await TestBed.configureTestingModule({
      imports: [HomePage],
    }).compileComponents();

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el placeholder de patterns y los escenarios demo de fixtures', async () => {
    const fixture = await createFixture();
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('@vitral/patterns');
    expect(text).toContain('5 escenarios demo de fixtures');
    for (const scenario of demoScenarios) {
      expect(text).toContain(scenario.id);
      expect(text).toContain(scenario.title.es);
    }
    expect(text).not.toContain('@vitral/fixtures (placeholder');
  });

  it('renderiza los wrappers de foundation en la sección temporal', async () => {
    const fixture = await createFixture();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('vitral-button')).not.toBeNull();
    expect(element.querySelector('vitral-icon')).not.toBeNull();
    expect(element.querySelector('[data-testid="theme-toggle"]')).not.toBeNull();
  });

  it('cambia el tema claro/oscuro alternando la clase dark en el elemento raíz', async () => {
    const fixture = await createFixture();
    const toggle = fixture.nativeElement.querySelector(
      '[data-testid="theme-toggle"]',
    ) as HTMLButtonElement;
    const lightBackground = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();

    expect(document.documentElement.classList.contains('dark')).toBeFalse();
    expect(toggle.getAttribute('aria-checked')).toBe('false');

    toggle.click();
    fixture.detectChanges();

    expect(document.documentElement.classList.contains('dark')).toBeTrue();
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    const darkBackground = getComputedStyle(document.documentElement)
      .getPropertyValue('--vitral-background')
      .trim();
    expect(darkBackground).not.toBe(lightBackground);

    toggle.click();
    fixture.detectChanges();

    expect(document.documentElement.classList.contains('dark')).toBeFalse();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
  });
});
