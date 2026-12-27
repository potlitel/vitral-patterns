# Tasks

## 1. Scaffold del workspace Angular

- [x] 1.1 Crear `package.json` raíz con Yarn 4 (`packageManager` y `engines.node >= 20.19`), `.yarnrc.yml` con `nodeLinker: node-modules` y verificar que `yarn install` termina sin errores.
- [x] 1.2 Configurar el workspace Angular 20 (`angular.json` y `tsconfig.json` en strict mode) con los proyectos y path aliases `@vitral/patterns` y `@vitral/fixtures`; verificar que `yarn ng version` reporta Angular 20 y la configuración es válida.
- [x] 1.3 Crear la librería `patterns` en `projects/patterns` con build vía `ng-packagr` y `ng-package.json`; verificar que `yarn ng build patterns` termina sin errores.
- [x] 1.4 Crear la aplicación `showcase` en `projects/showcase` (standalone, routing, SCSS) con una ruta inicial placeholder; verificar que `yarn ng build showcase` termina sin errores.
- [x] 1.5 Crear la librería `fixtures` en `libs/fixtures` con un export placeholder; verificar que `yarn ng build fixtures` compila y que `showcase` puede importar `@vitral/fixtures`.

## 2. Empaquetado de la librería y consumo

- [x] 2.1 Configurar `projects/patterns/package.json` con nombre `@vitral/patterns`, `peerDependencies` de Angular, `sideEffects: false` y `public-api.ts` con un export placeholder; verificar que `yarn ng build patterns` genera `dist/patterns/package.json`, bundle FESM2022 y archivos `.d.ts`.
- [x] 2.2 Consumir el export placeholder de `@vitral/patterns` en la página inicial de `showcase`; verificar que `yarn ng build showcase` compila en strict mode y que la página servida muestra el contenido sin errores de consola.

## 3. Storybook base

- [x] 3.1 Instalar y configurar Storybook para Angular 20 en `.storybook/` con glob de stories sobre `projects/patterns/**/*.stories.ts` y estilos globales compartidos; verificar que `yarn storybook` levanta el servidor y `yarn build:storybook` genera el build estático.
- [x] 3.2 Crear una story smoke que importe el export placeholder de `patterns` y el de `fixtures`; verificar que se renderiza en Storybook y aparece en el build estático sin errores.

## 4. Tooling de calidad y estilos base

- [x] 4.1 Configurar ESLint con `angular-eslint` para los proyectos del workspace y el script raíz `lint`; verificar que `yarn lint` termina con código 0.
- [x] 4.2 Configurar el runner de tests de Angular 20 con specs smoke en `patterns` y `showcase` y el script raíz `test` en modo no interactivo; verificar que `yarn test` termina con código 0.
- [x] 4.3 Configurar Tailwind 3.4 base y estilos globales para `showcase` y Storybook, sin decidir aún preset ni CSS precompilado de la librería; verificar que `yarn ng build showcase` y `yarn build:storybook` pasan y que la story smoke refleja estilos aplicados.
- [x] 4.4 Definir los scripts raíz `build`, `build:patterns`, `build:showcase`, `test`, `lint`, `storybook` y `build:storybook`; verificar que cada uno existe en `package.json` y se ejecuta con `yarn <script>`.

## 5. Documentación, licencia y OpenSpec

- [x] 5.1 Crear README con propósito, estructura, requisitos (Node 20.19+, Yarn 4), comandos de setup/build/test/lint/Storybook y nota de marca Vitral, paquete `@vitral/patterns` (scope npm a confirmar) y licencia provisional; verificar que cada comando documentado existe en `package.json`.
- [x] 5.2 Agregar LICENSE MIT provisional y `.gitignore`; verificar mediante búsqueda de texto que el scaffold no contiene nombres de clientes, secretos ni rutas internas de producción.
- [x] 5.3 Enriquecer `openspec/config.yaml` con el contexto del proyecto (marca Vitral y paquete `@vitral/patterns`, Angular 20, Yarn 4, patterns-first, extracción literal en v1, artefactos en español, backoffice solo como referencia de lectura); verificar que `openspec validate bootstrap-patterns-workspace` finaliza sin errores.
- [x] 5.4 Crear el primer commit en `main` con el scaffold, `openspec/config.yaml`, `.agents/skills` y los artefactos del change; verificar con `git show --stat HEAD` que los incluye y que `git status` queda limpio.

## 6. Verificación de integración

- [x] 6.1 Ejecutar en limpio `yarn install`, `yarn build`, `yarn lint`, `yarn test` y `yarn build:storybook`; verificar que todos terminan con código 0.
- [x] 6.2 Inspeccionar `dist/patterns` y verificar que contiene `package.json`, bundle FESM2022 y declaraciones `.d.ts`, y que `showcase` consume la librería sin errores.
- [x] 6.3 Ejecutar `openspec validate bootstrap-patterns-workspace --strict` y verificar que no hay errores ni warnings.
- [x] 6.4 Revisar `git status` y `git log -1`; verificar que el árbol queda limpio y que el commit inicial contiene OpenSpec y el scaffold.

## Workflow follow-up

- Archivar el change cuando la revisión esté aprobada y verificar que se consolide `openspec/specs/platform/workspace/spec.md`.
- Iniciar el siguiente change meta: `add-i18n-core`.
