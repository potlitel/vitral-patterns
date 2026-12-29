# Proposal

## Why

El showcase actual es una única página placeholder que solo prueba el scaffold. Después de contar con i18n, foundation, fixtures y Storybook, falta el sitio de documentación para consumidores: guías de instalación y estilos, catálogo bilingüe de patterns, playground con escenarios compartidos y snippets copiables. Storybook es un laboratorio interno y no reemplaza esa documentación. Construir el sitio antes de extraer `multi-select` da un lugar real donde documentar cada pattern desde el primer día.

## What Changes

- Construir en `projects/showcase` un docs site Angular standalone con shell accesible, rutas lazy para inicio, guía, catálogo de patterns, ficha por id, laboratorio de plataforma y 404, y controles de locale `es`/`en` y tema claro/oscuro.
- Crear un modelo de contenido bilingüe propio del showcase con paridad de claves `es`/`en`; el locale activo usa `VitralI18nService` como fuente única y actualiza `lang` del documento y título sin recargar. El contenido largo no se agrega a los diccionarios publicados de la librería.
- Definir un registro tipado de patterns inyectable con id, metadatos bilingües, escenarios de `@vitral/fixtures`, esquema de controles, host de preview y snippets; el catálogo muestra estado vacío hasta extraer patterns y el detalle cubre ids inexistentes con 404.
- Implementar un playground reutilizable que enumere escenarios de fixtures, actualice la preview en vivo con componentes/tokens de foundation y se use en el laboratorio con `demoScenarios`.
- Implementar bloques de código copiables con Clipboard API, feedback `aria-live` y fallback accesible, y redactar guías bilingües de instalación, `styles.css`, i18n y puente ngx-translate con ejemplos alineados a la API real.
- Aplicar tokens de foundation en tema claro/oscuro, diseño adaptable desde 360px y build estático en `dist/showcase`.
- Quedan fuera: extracción de patterns, hosting/despliegue, SSR/prerender, analítica, regresión visual, cambios al laboratorio de Storybook y pipeline de release. La ficha de un pattern real se agrega al extraerlo, reutilizando el registro y el playground.

## Capabilities

### New Capabilities

- `platform/showcase-docs`: docs site bilingüe del showcase con shell y rutas, registro de patterns, playground con fixtures, guías de consumo, snippets copiables y tema foundation.

### Modified Capabilities

- Ninguna.

## Impact

Afecta `projects/showcase` (rutas, páginas, contenido bilingüe, componentes de docs y tests), `projects/showcase/src/styles.scss`, posiblemente `tailwind.config.js` y la documentación raíz. No modifica `projects/patterns`, `libs/fixtures`, `.storybook` ni `agrimpex-backoffice`. Depende de `add-i18n-core`, `add-foundation-layer`, `add-fixtures-and-scenarios` y `add-storybook-lab`. Los datos de demo son sintéticos y no se agregan dependencias de backend ni de UI externas.
