# Tasks

## 1. Dependencias y entry point foundation

- [x] 1.1 Instalar y fijar en el workspace las dependencias de UI compatibles con Angular 20 y Tailwind 3.4 (`@spartan-ng/brain`, `@ng-icons/core`, `@ng-icons/lucide`, `@angular/cdk`, `clsx`, `tailwind-merge` y helpers estrictamente necesarios), y declarar en `projects/patterns/package.json` los peers de UI de foundation; verificar con `yarn install` y `yarn build:patterns` que la instalación y el build terminan sin errores.
- [x] 1.2 Crear el secondary entry point `projects/patterns/foundation` con `ng-package.json`, `tsconfig`, `src/public-api.ts` y alias `@vitral/patterns/foundation` en `tsconfig.json`; verificar que `yarn build:patterns` genera `dist/patterns/foundation/package.json`, FESM2022 y `.d.ts`.
- [x] 1.3 Agregar la restricción de ESLint que prohíbe imports de Spartan, ng-icons y CDK en `projects/patterns` fuera de `foundation` (y de ngx-translate fuera de los puntos permitidos); verificar con una importación prohibida temporal que `yarn lint` falla y que al retirarla vuelve a pasar.

## 2. Tokens y distribución de estilos

- [x] 2.1 Crear la fuente de tokens `--vitral-*` para tema claro (`:root`) y oscuro (`.dark`) con valores HSL y el preset Tailwind compartido que mapea colores semánticos y radio conservando los nombres de clases de los componentes de referencia; verificar que showcase compila con el preset y que los tokens cambian bajo `.dark`.
- [x] 2.2 Configurar la generación del CSS precompilado de la librería (tokens + utilidades usadas, sin preflight de Tailwind) y el script `build:patterns` para producir `dist/patterns/styles.css`; verificar que el archivo existe, contiene variables `--vitral-*` y clases de los wrappers, no contiene preflight y que `yarn build:patterns` termina con código 0.
- [x] 2.3 Actualizar `tailwind.config.js`, los estilos globales de showcase y la configuración de Storybook para consumir el preset/tokens compartidos; agregar una sección temporal en la home del showcase con botón, icono y switch de tema claro/oscuro, y un spec que verifique el cambio de tema; verificar con `yarn test`, `yarn build:showcase` y `yarn build:storybook`.

## 3. Wrappers foundation

- [x] 3.1 Implementar el helper interno de composición de clases y el componente `vitral-button` con variantes, tamaños, `type`, `disabled`, `loading`, proyección de contenido y bloqueo de interacción en estados no operativos; cubrir con specs variante/tamaño, click, disabled y loading y verificar que pasan.
- [x] 3.2 Implementar `vitral-icon` con registro curado inicial de iconos Lucide, tamaños configurables y comportamiento decorativo (`aria-hidden`) o etiquetado (`role="img"` + `aria-label`); cubrir con specs ambos modos y tamaños y verificar que pasan.
- [x] 3.3 Revisar la API exportada de foundation y sus declaraciones generadas para confirmar que no reexporta tipos de Spartan, ng-icons ni CDK; verificar con `yarn build:patterns` y búsqueda en `dist/patterns/foundation/**/*.d.ts`.

## 4. Avisos, documentación e integración

- [x] 4.1 Crear `THIRD_PARTY_NOTICES.md` con las licencias/atribuciones de las piezas adaptadas de Spartan, ng-icons/Lucide, CDK y cualquier helper incorporado; verificar que las piezas adaptadas queden identificadas y que el archivo existe en la raíz.
- [x] 4.2 Documentar en `projects/patterns/README.md` y el README raíz la frontera foundation, tabla de tokens, activación de tema `.dark`, importación de `@vitral/patterns/styles.css`, cómo agregar wrappers/iconos y la regla de no importar UI de terceros en patterns; verificar que rutas y comandos documentados existen.
- [x] 4.3 Ejecutar `yarn lint`, `yarn test`, `yarn build` y `yarn build:storybook` en limpio; inspeccionar `dist/patterns/foundation`, `dist/patterns/styles.css` y `dist/patterns/package.json` para confirmar peers y ausencia de Tailwind/fixtures como dependencias obligatorias, y verificar que todos los comandos terminan con código 0.
- [x] 4.4 Ejecutar `openspec validate add-foundation-layer --strict` y revisar `git status`; verificar que no hay errores de validación ni cambios fuera del alcance previsto.

## Workflow follow-up

- Archivar el change al aprobar la revisión y verificar que se consolide `openspec/specs/platform/foundation/spec.md`.
- Iniciar el siguiente change Meta: `add-fixtures-and-scenarios`.
