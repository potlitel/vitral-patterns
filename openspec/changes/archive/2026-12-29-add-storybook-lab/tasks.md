# Tasks

## 1. Dependencias, addons y configuración base

- [x] 1.1 Instalar como devDependencies de Storybook 10.6 compatibles con Angular 20 `@storybook/addon-docs`, `@storybook/addon-a11y`, `@storybook/addon-themes`, `@storybook/test-runner`, `playwright` y los helpers de servidor estático necesarios, y agregar el script `test:storybook`; verificar con `yarn install` y `yarn build:storybook` que no se agregaron dependencias a `projects/patterns/package.json` ni errores de compilación.
- [x] 1.2 Actualizar `.storybook/main.ts` para registrar los tres addons, mantener el framework `@storybook/angular` con builder Webpack y el glob de stories de `projects/patterns`, configurar el addon de docs y asegurar que no aparece `@storybook/addon-essentials`; verificar con `yarn build:storybook` que `storybook-static/index.json` contiene las historias y que el build termina con código 0.
- [x] 1.3 Consumir en Storybook los estilos y tokens compartidos de foundation definidos en `add-foundation-layer`, sin duplicar variables ni colores hardcodeados en `.storybook`; verificar que el canvas renderiza con el tema claro y que las variables `--vitral-*` están presentes en el bundle de Storybook.

## 2. Preview global: i18n, tema y toolbar

- [x] 2.1 Configurar en `.storybook/preview.ts` los globals `locale` (`es`/`en`, inicial `es`) y `theme` (`light`/`dark`, inicial `light`) visibles en la toolbar; verificar que la toolbar de Storybook muestra ambos selectores en `yarn storybook`.
- [x] 2.2 Implementar el decorator global con `provideVitralI18n`, un wrapper que inyecte `VitralI18nService` y sincronice el global `locale` con `setLocale` y `document.documentElement.lang`, y `withThemeByClassName` de `@storybook/addon-themes` mapeando `dark` a la clase `.dark` sobre el elemento raíz; verificar con historias que fijen ambos globals que los textos cambian de idioma y que los tokens computados cambian al activar `.dark` sin recargar.
- [x] 2.3 Agregar una historia o prueba de humo de tema que compare `getComputedStyle` de una superficie antes y después de `.dark`; verificar que el valor computado cambia y que el test-runner la ejecuta sin errores.

## 3. Catálogo de historias del laboratorio

- [x] 3.1 Eliminar `projects/patterns/src/lib/smoke.stories.ts` y crear historias tipadas `Platform/Foundation/Button` y `Platform/Foundation/Icon` con `Meta`/`StoryObj`, variantes, tamaños, disabled/loading, icono decorativo/etiquetado y textos vía `@vitral/patterns/i18n`; verificar con `yarn build:storybook` que ambas aparecen en el índice y que no importan placeholders.
- [x] 3.2 Crear historias explícitas para los escenarios demo `basic`, `empty`, `loading`, `error` y `many-items` que resuelvan `demoScenarios` de `@vitral/fixtures` por id, muestren título/descripción en el locale activo y usen componentes de foundation; verificar que el índice estático lista las cinco historias y que no existen copias locales de datos ni llamadas de red.
- [x] 3.3 Implementar una interacción con `play` usando `storybook/test` (`expect`, `userEvent` y `fn` si aplica) que haga click en un botón de foundation con un host de estado y afirme el cambio visible; verificar que `yarn test:storybook` ejecuta el `play` y pasa, y que una aserción rota temporalmente hace fallar el comando (luego revertirla).

## 4. Accesibilidad y ejecución automatizada

- [x] 4.1 Configurar `parameters.a11y.test = 'error'` en `.storybook/preview.ts` y revisar que las historias iniciales no tengan violaciones axe ni controles sin nombre accesible; verificar que el test-runner pasa y que quitar temporalmente el label de un botón solo-icono hace fallar la verificación (luego revertirlo).
- [x] 4.2 Implementar `yarn test:storybook` para construir Storybook, servir `storybook-static` en local, esperar el puerto y ejecutar `test-storybook` con Playwright headless sobre todas las historias, deteniendo el servidor y propagando el código de salida; verificar con `yarn test:storybook` que termina con código 0 y que un fallo simulado devuelve código distinto de cero.
- [x] 4.3 Revisar aislamiento: `dist/patterns` no contiene stories ni configuración de Storybook, `projects/patterns/package.json` no declara addons/test-runner y las importaciones de historias no usan fixtures en código publicado; verificar con `yarn build:patterns` y búsqueda en `dist/patterns` y `projects/patterns/package.json`.

## 5. Documentación e integración

- [x] 5.1 Crear `.storybook/README.md` y actualizar el README raíz con: ejecución de `yarn storybook`, `yarn build:storybook` y `yarn test:storybook`; instalación de Chromium para Playwright; convenciones de historias tipadas, i18n, temas y fixtures; uso de `storybook/test` y criterios de accesibilidad; verificar que cada comando documentado existe en `package.json`.
- [x] 5.2 Ejecutar en limpio `yarn lint`, `yarn test`, `yarn build`, `yarn build:showcase`, `yarn build:storybook` y `yarn test:storybook`; verificar que todos terminan con código 0 y que el build de showcase no consumió stories ni dependencias nuevas de test.
- [x] 5.3 Ejecutar `openspec validate add-storybook-lab --strict` y revisar `git status`; verificar que no quedan errores ni cambios fuera del alcance previsto.

## Workflow follow-up

- Archivar el change al aprobar la revisión y verificar que se consolide `openspec/specs/platform/storybook/spec.md`.
- Iniciar el siguiente change Meta: `add-showcase-docs`.
