# Proposal

## Why

Los changes Meta de i18n, foundation y fixtures ya proveen las piezas de plataforma, pero Storybook sigue con una única story smoke sin addons, sin proveedores y con placeholders. Sin un laboratorio que integre i18n, tokens, temas, fixtures, accesibilidad e interacciones, cada pattern extraído estrenaría su propia configuración y los errores de integración aparecerían recién en el showcase o en el producto. El laboratorio debe existir antes de extraer `multi-select` y antes del docs site.

## What Changes

- Configurar Storybook 10.6 sobre Angular 20 con `@storybook/addon-docs`, `@storybook/addon-a11y` y `@storybook/addon-themes`; las capacidades Essentials de Storybook 10 ya viven en core (controles, acciones, viewport, backgrounds, toolbars) y no se instala `@storybook/addon-essentials`.
- Proveer en el preview global el i18n de Vitral y los tokens/estilos de foundation, con toolbar para locale `es`/`en` y tema claro/oscuro sincronizados con `VitralI18nService`, `lang` del documento y la clase `.dark`.
- Reemplazar la story smoke por historias tipadas de foundation (botón e icono) y una por cada escenario demo estándar (`basic`, `empty`, `loading`, `error`, `many-items`) consumiendo `demoScenarios` de `@vitral/fixtures` y textos de `@vitral/patterns/i18n`, sin placeholders ni copias locales.
- Agregar interacciones con `play` y utilidades de `storybook/test`, configurar `parameters.a11y.test = 'error'` y sumar el runner automatizado `@storybook/test-runner` + Playwright mediante `yarn test:storybook` contra el build estático.
- Documentar el laboratorio, sus convenciones y el requisito de Chromium para Playwright; mantener stories, configuración y dependencias de Storybook fuera del paquete publicado.
- Quedan fuera de este change: extracción de patterns, docs site y playground del showcase, pipeline de CI/release (lo consume `add-release-pipeline`), regresión visual/Chromatic, `@storybook/addon-vitest`/Angular 21 y despliegue de Storybook.

## Capabilities

### New Capabilities

- `platform/storybook`: laboratorio interno de Storybook con proveedores de plataforma, temas, fixtures, accesibilidad obligatoria, interacciones y ejecución automatizada de historias.

### Modified Capabilities

- Ninguna.

## Impact

Afecta a `.storybook/`, a las stories de `projects/patterns` (solo `*.stories.ts`), a `package.json` raíz (devDependencies y scripts), posiblemente a `angular.json` y a la documentación raíz. No agrega dependencias de runtime ni archivos a `dist/patterns`; no modifica `projects/showcase`, `libs/fixtures` ni `agrimpex-backoffice`. Depende de los changes `add-i18n-core`, `add-foundation-layer` y `add-fixtures-and-scenarios` ya implementados.
