import { Injectable, signal } from '@angular/core';

/**
 * Tema claro/oscuro del showcase. Alterna la clase `.dark` en el elemento raíz
 * para que los tokens de foundation cambien sin recargar la aplicación.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly darkState = signal(false);

  readonly isDark = this.darkState.asReadonly();

  constructor() {
    this.applyTheme();
  }

  setDark(isDark: boolean): void {
    this.darkState.set(isDark);
    this.applyTheme();
  }

  toggle(): void {
    this.setDark(!this.darkState());
  }

  private applyTheme(): void {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', this.darkState());
    }
  }
}
