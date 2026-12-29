import { multiSelectScenarios } from '@vitral/fixtures';

import { MultiSelectPreviewComponent } from './multi-select-preview';
import type { PatternDoc } from './pattern-doc.model';

const FORM_SNIPPET = `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  VitralMultiSelect,
  type VitralMultiSelectItem,
  type VitralMultiSelectValue,
} from '@vitral/patterns';

// Estilos: importa @vitral/patterns/styles.css en tu configuración o styles.scss.

@Component({
  selector: 'app-ports',
  imports: [ReactiveFormsModule, VitralMultiSelect],
  template: \`
    <vitral-multi-select
      [items]="ports()"
      bindLabel="name"
      bindValue="id"
      ariaLabel="Puertos"
      [formControl]="portsControl"
    />
  \`,
})
export class PortsComponent {
  readonly ports = signal<readonly VitralMultiSelectItem[]>([
    { id: 'ar-bue', name: 'Buenos Aires' },
    { id: 'cl-scl', name: 'Santiago' },
  ]);
  readonly portsControl = new FormControl<VitralMultiSelectValue[]>([], {
    nonNullable: true,
  });
}`;

const PROVIDER_SNIPPET = `import { ApplicationConfig } from '@angular/core';
import { provideVitralI18n } from '@vitral/patterns/i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideVitralI18n({
      defaultLocale: 'es',
      fallbackLocale: 'en',
      overrides: {
        es: {
          'vitral.multiSelect.placeholder': 'Elegí tus opciones',
          'vitral.multiSelect.selectedCount': '{{count}} opciones elegidas',
          'vitral.multiSelect.noItems': 'Sin coincidencias',
          'vitral.multiSelect.removeItem': 'Quitar {{label}}',
          'vitral.multiSelect.listLabel': 'Opciones disponibles',
        },
        en: {
          'vitral.multiSelect.placeholder': 'Choose your options',
          'vitral.multiSelect.selectedCount': '{{count}} options chosen',
          'vitral.multiSelect.noItems': 'No matches',
          'vitral.multiSelect.removeItem': 'Remove {{label}}',
          'vitral.multiSelect.listLabel': 'Available options',
        },
      },
    }),
  ],
};`;

export const multiSelectPatternDoc: PatternDoc = {
  id: 'multi-select',
  title: { es: 'Selección múltiple', en: 'Multi select' },
  description: {
    es: 'Selecciona varios puertos o terminales con búsqueda, chips removibles, contador e integración en vivo con Reactive Forms.',
    en: 'Select multiple ports or terminals with search, removable chips, a counter and live Reactive Forms integration.',
  },
  scenarios: multiSelectScenarios,
  controls: [
    {
      key: 'disabled',
      label: { es: 'Deshabilitado', en: 'Disabled' },
      type: 'boolean',
      defaultValue: false,
    },
    {
      key: 'placeholder',
      label: { es: 'Placeholder', en: 'Placeholder' },
      type: 'text',
      defaultValue: '',
    },
  ],
  preview: MultiSelectPreviewComponent,
  snippets: [
    {
      id: 'multi-select-form',
      language: 'ts',
      title: 'Reactive Forms',
      code: FORM_SNIPPET,
    },
    {
      id: 'multi-select-provider',
      language: 'ts',
      title: 'i18n del pattern',
      code: PROVIDER_SNIPPET,
    },
  ],
};
