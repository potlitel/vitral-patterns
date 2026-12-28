# Tasks

## 1. Modelo de contenido, locale y shell

- [x] 1.1 Definir en `projects/showcase/src/app/content` los tipos del contenido del sitio (`SiteContent`, secciones de guía, `LocalizedText`, `CodeSnippet`) con estructura completa `es`/`en`, y un `ShowcaseContentService` que computa el contenido según `VitralI18nService.locale`; verificar con un spec de paridad recursiva que ambos idiomas tienen las mismas claves/secciones, ningún texto vacío y que los diccionarios de `@vitral/patterns` no contienen claves del showcase.
- [x] 1.2 Implementar el shell accesible (`SiteShell`/`App`) con skip link, landmarks, header, navegación con `aria-current`, footer y controles de locale `es`/`en` y tema claro/oscuro con nombres accesibles; verificar con specs de navegación por teclado y con `yarn build:showcase`.
- [x] 1.3 Configurar las rutas lazy de inicio, guía, catálogo, detalle por id, laboratorio y 404, y un efecto que actualiza `document.documentElement.lang` y `Title` al cambiar locale/ruta; verificar con specs que el cambio de idioma actualiza textos, `lang` y título sin recargar y que una ruta desconocida muestra 404.
- [x] 1.4 Crear `ThemeService` del showcase que alterna `.dark` en `document.documentElement` y consumir el preset/tokens de foundation en los estilos del sitio (sin colores hardcodeados); verificar con un spec que el botón refleja `aria-pressed`, que `.dark` se agrega/retira y que los tokens computados cambian.

## 2. Registro de patterns, catálogo y guías

- [x] 2.1 Definir los modelos `PatternDoc`, `PlaygroundControl`, `PatternPreview`, `CodeSnippet` y el token `VITRAL_PATTERN_DOCS` con valor por defecto vacío; verificar con un spec que valida ids kebab-case únicos y campos requeridos sobre el registro.
- [x] 2.2 Implementar la página de catálogo con listado desde el registro y empty state accesible, y la página de detalle por `:id` con vista 404 para ids inexistentes; verificar con specs que sobrescriben el token con un `PatternDoc` de ejemplo y cubren catálogo, detalle, id inexistente y enlaces.
- [x] 2.3 Redactar las secciones bilingües de la guía de consumo (instalación, `styles.css`, i18n, testing y puente ngx-translate) con snippets que usen únicamente comandos, imports y providers existentes; verificar con specs que las secciones existen en ambos idiomas y que los ejemplos clave referencian `@vitral/patterns`, `@vitral/patterns/styles.css`, `@vitral/patterns/i18n` y `@vitral/patterns/ngx-translate`.

## 3. Playground y fixtures en el laboratorio

- [x] 3.1 Implementar `PlaygroundComponent` con selector de escenarios desde `VitralScenarioCollection`, controles generados desde el esquema (`boolean`, `text`, `select`), preview en vivo vía componente host y textos localizados de título/descripción de escenario; verificar con specs que cambiar escenario actualiza los datos recibidos y cambiar control actualiza el input de la preview.
- [x] 3.2 Crear la página `/laboratorio` que consume `demoScenarios` de `@vitral/fixtures` y un componente host de preview con foundation, mostrando los estados demo y el contador de ítems; verificar con specs y búsqueda que no hay copias locales de escenarios, imports de red ni `fetch` y que el laboratorio funciona en ambos locales.
- [x] 3.3 Conectar el playground y los snippets en la ficha de pattern y en el laboratorio, asegurando que el contenido de escenarios se lea de fixtures y la preview use los tokens de foundation; verificar con `yarn test` y revisión de imports.

## 4. Snippets copiables y accesibilidad

- [x] 4.1 Implementar `CodeBlockComponent` con `<pre><code>` escapado, botón de copiar con nombre accesible, llamada a `navigator.clipboard.writeText`, estado `idle/copied/error` y región `aria-live`; verificar con specs que copia el código exacto, anuncia éxito, maneja rechazo y ausencia de Clipboard API sin excepción y deja el código seleccionable.
- [x] 4.2 Integrar los bloques copiables en las guías y fichas y revisar que todos los snippets sean legibles, no contengan secretos ni datos internos y correspondan a la API real; verificar con specs y revisión de contenido.
- [x] 4.3 Verificar accesibilidad y responsive del sitio en viewport de 360px y con teclado (skip link, landmarks, foco visible, controles etiquetados, `aria-current` y sin overflow horizontal); corregir hallazgos y registrar la verificación en la entrega.

## 5. Documentación e integración final

- [x] 5.1 Crear/actualizar `projects/showcase/README.md` y el README raíz con rutas, comandos, arquitectura de contenido bilingüe, contrato `PatternDoc`, cómo agregar escenarios de un pattern y fallback de SPA para hosting; verificar que los comandos documentados existen y que el README no menciona placeholders como estado actual.
- [x] 5.2 Eliminar los restos de placeholders de la home y la sección temporal de foundation en showcase, actualizar `home-page.spec.ts`/`app.spec.ts` a los nuevos componentes y verificar con búsqueda que no quedan imports de `PATTERNS_PLACEHOLDER`/`FIXTURES_PLACEHOLDER` en `projects/showcase/src/app`.
- [x] 5.3 Ejecutar en limpio `yarn lint`, `yarn test`, `yarn build`, `yarn build:showcase` y `yarn build:storybook`; verificar que todos terminan con código 0, que `dist/showcase` contiene `index.html`, assets y chunks lazy y que Storybook no se vio afectado.
- [x] 5.4 Ejecutar `openspec validate add-showcase-docs --strict` y revisar `git status`; verificar que no hay errores ni cambios fuera de `projects/showcase`, documentación y configuración de estilos prevista.

## Workflow follow-up

- Archivar el change al aprobar la revisión y verificar que se consolide `openspec/specs/platform/showcase-docs/spec.md`.
- Iniciar el siguiente change Meta: `add-release-pipeline`.
