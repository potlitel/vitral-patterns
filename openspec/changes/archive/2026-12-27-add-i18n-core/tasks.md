# Tasks

## 1. Entry points y dependencias

- [x] 1.1 Crear los secondary entry points `projects/patterns/i18n` y `projects/patterns/ngx-translate` con sus `ng-package.json`, `tsconfig` y `public-api.ts`, y agregar los aliases `@vitral/patterns/i18n` y `@vitral/patterns/ngx-translate` en `tsconfig.json`; verificar con `yarn build:patterns` que `dist/patterns/i18n` y `dist/patterns/ngx-translate` contienen `package.json`, bundle FESM2022 y `.d.ts`.
- [x] 1.2 Agregar `@ngx-translate/core` como devDependency raíz para compilar y testear el puente, declararlo como peer opcional (`peerDependencies` + `peerDependenciesMeta`) en `projects/patterns/package.json` y confirmar que el entry point `i18n` no lo importa; verificar con `yarn install` y una búsqueda de imports en `projects/patterns/i18n` y en el bundle del core.

## 2. Core i18n

- [x] 2.1 Definir los tipos públicos (`VitralLocale`, `VitralDictionary`, `VitralI18nConfig`, claves) y los diccionarios `es`/`en` iniciales con namespace `vitral.common.*`; verificar con un test que ambos locales tienen exactamente las mismas claves, valores no vacíos y prefijo `vitral.`.
- [x] 2.2 Implementar `provideVitralI18n` y `VitralI18nService` con señal de locale, `setLocale`, resolución con fallback `es`→`en` (configurable), retorno de la clave inexistente e interpolación `{{param}}`; verificar con specs de configuración inicial, cambio reactivo en componente, fallback, clave inexistente e interpolación.
- [x] 2.3 Implementar el merge de sobrescrituras por locale sin mutar los diccionarios base y el helper `provideVitralI18nTesting`; verificar con specs de override parcial, aislamiento entre dos inyectores y consumo del helper de testing.
- [x] 2.4 Exportar la API pública del entry point `i18n` y verificar que `yarn build:patterns` genera las declaraciones esperadas; agregar un test que falle si aparece un import de `@ngx-translate/core` fuera del entry point del puente.

## 3. Puente opcional a ngx-translate

- [x] 3.1 Implementar `provideVitralI18nWithNgxTranslate` en `@vitral/patterns/ngx-translate` con registro de diccionarios (defaults + overrides) en `TranslateService` para `es` y `en`, lectura del idioma activo, suscripción a `onLangChange`, fallback ante idiomas no soportados y delegación de `setLocale` vía token de escritura de locale; verificar con specs que cubran sincronización en ambos sentidos y sobrescrituras.
- [x] 3.2 Verificar el contrato de dependencia opcional: el puente compila con `@ngx-translate/core` instalado como devDependency, el core compila sin importarlo y el `package.json` generado en `dist/patterns` declara el peer opcional; comprobar con `yarn build:patterns` y revisión del manifiesto generado.

## 4. Documentación e integración

- [x] 4.1 Documentar en `projects/patterns/README.md` y en el README raíz el provider, `t()`, interpolación, claves namespaced, overrides, testing y uso del puente con una app que ya tiene `provideTranslateService`; verificar que todos los imports y comandos documentados existen en el build.
- [x] 4.2 Ejecutar en limpio `yarn lint`, `yarn test`, `yarn build` y `yarn build:storybook`; verificar que todos terminan con código 0 y que el smoke de Storybook sigue compilando con el nuevo código.
- [x] 4.3 Ejecutar `openspec validate add-i18n-core --strict` y revisar `git status`; verificar que no quedan errores de validación ni cambios fuera de los archivos previstos.

## Workflow follow-up

- Archivar el change al aprobar la revisión y verificar que se consolide `openspec/specs/platform/i18n/spec.md`.
- Iniciar el siguiente change Meta: `add-foundation-layer`.
