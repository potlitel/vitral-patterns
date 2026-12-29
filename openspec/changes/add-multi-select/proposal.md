# Proposal

## Why

La plataforma de Vitral ya tiene i18n, foundation, fixtures, laboratorio de Storybook, docs site y pipeline de release, pero todavía no existe ningún pattern público. `multi-select` es el primer candidato porque el backoffice de Agrimpex ya cuenta con una referencia completa (`ui-multi-select`) y porque el ecosistema necesita ejercitarse de punta a punta con un pattern real: API pública tipada, textos `vitral.*`, estilos foundation, escenarios compartidos, stories accesibles, ficha en el showcase y paquete verificable.

Extraerlo ahora convierte la referencia en un componente propio de Vitral, elimina la deuda de accesibilidad y tipado detectada en el original y deja una plantilla repetible para los patterns siguientes (`filter-pills`, `file-dropzone`, `paginator`).

## What Changes

- Crear el pattern público `VitralMultiSelect` (selector `vitral-multi-select`, standalone) en `projects/patterns/src/lib/multi-select` y exportarlo desde `@vitral/patterns`; retirar el export temporal `PATTERNS_PLACEHOLDER`.
- Mantener la API de la referencia (`items` obligatorio, `bindLabel='name'`, `bindValue='id'`, `placeholder`, `selectionChange`) y el comportamiento de `ControlValueAccessor` (escritura de valor, `onChange`, `onTouched` y estado deshabilitado), reemplazando `any` por tipos propios (`VitralMultiSelectValue = string | number`) y agregando `ariaLabel` opcional para nombrar el control.
- Conservar la interacción v1: trigger con placeholder o contador de seleccionados, panel desplegable con búsqueda insensible a mayúsculas sobre el label, lista filtrada con estado vacío, selección múltiple con check, chips de seleccionados con botón de quitar y emisión por `selectionChange`.
- Elevar la accesibilidad y el teclado al estándar de Vitral: roles ARIA de listbox multiselect, `aria-expanded`/`aria-controls`/`aria-selected`, nombres accesibles, navegación con flechas, Enter/Espacio, Escape con retorno de foco, cierre por click fuera, foco visible y botones de quitar etiquetados.
- Migrar los textos de UI a `@vitral/patterns/i18n` con el namespace `vitral.multiSelect.*` en diccionarios `es`/`en` (placeholder, contador interpolado, estado sin resultados, quitar elemento y etiqueta genérica de opciones); sin claves `TEXT.*` ni ngx-translate directo.
- Estilizar el pattern con tokens y clases semánticas estáticas de foundation, usando `VitralIcon` para los iconos; mover `w-full` del `@apply` de la referencia a la plantilla y no importar Spartan, ng-icons, CDK ni ngx-translate desde el pattern.
- Agregar a `@vitral/fixtures` una factory determinista de ítems y la colección `multiSelectScenarios` (`basic`, `empty`, `many-items` y `preselected`) con títulos/descripciones bilingües y datos sintéticos congelados en profundidad.
- Sumar stories de Storybook tipadas con escenarios compartidos, interacciones `play` (búsqueda, selección, quitar, teclado y Escape) y cumplimiento axe; y una ficha `PatternDoc` de `multi-select` con preview host conectado a `FormControl`, controles de playground y snippets copiables en el showcase.
- Actualizar documentación, tests y el changeset de `@vitral/patterns`; quedarán fuera otros patterns, la integración en `agrimpex-backoffice` y cualquier publicación real en npm.

## Capabilities

### New Capabilities

- `patterns/multi-select`: comportamiento público del pattern multi-select de Vitral: API tipada con `ControlValueAccessor`, búsqueda y selección múltiple, accesibilidad y teclado, estilos foundation, i18n `vitral.multiSelect.*`, escenarios de fixtures, stories de Storybook y ficha con playground en el showcase.

### Modified Capabilities

- Ninguna.

## Impact

Afecta `projects/patterns` (nuevo pattern, tipos, tests, stories, diccionario i18n, `public-api.ts`, retiro del placeholder y README), `libs/fixtures` (factory, escenarios, tests y `public-api.ts`), `projects/showcase` (preview host, `PatternDoc`, registro en `app.config.ts`, contenido de estado y tests), `.storybook` solo mediante las nuevas stories y documentación de convenciones, y README raíz. El build de `patterns` incorporará las utilidades nuevas en `dist/patterns/styles.css` y el changeset minor versionará el paquete sin publicarlo. No modifica `projects/patterns/foundation` (ya tiene los iconos necesarios), ni `agrimpex-backoffice`, ni el pipeline de release. La publicación npm sigue condicionada a scope, licencia y permiso legal pendientes.
