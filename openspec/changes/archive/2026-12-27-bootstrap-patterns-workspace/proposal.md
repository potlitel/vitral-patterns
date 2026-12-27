# Proposal

## Why

La paleta de patterns reutilizables necesita un hogar propio, separado del backoffice de Agrimpex, con historial y especificaciones desde el primer commit. Hoy no existe un workspace Angular que compile, empaquete, muestre y documente la librería de forma reproducible; crearlo primero permite que cada pattern posterior se extraiga sobre una base estable y publicable.

## What Changes

- Crear el repositorio `patterns-workspace` con un workspace Angular 20 multi-proyecto y OpenSpec configurado con artefactos en español.
- Crear la librería `patterns` en `projects/patterns` con build mediante `ng-packagr` (Angular Package Format) y paquete `@vitral/patterns` (marca Vitral).
- Crear la aplicación `showcase` en `projects/showcase` como host de documentación y preview.
- Crear la librería `fixtures` en `libs/fixtures` como fuente compartida de escenarios y datos fake.
- Configurar Storybook en la raíz apuntando a las stories de la librería y del showcase, con una story smoke que valide el arranque.
- Configurar TypeScript estricto, ESLint, runner de tests y scripts raíz para build, test, lint y Storybook.
- Agregar README, LICENSE provisional (MIT), `.gitignore` y contexto del proyecto en `openspec/config.yaml`.
- Dejar fuera de este change la extracción de componentes, el core de i18n, la capa foundation, el sistema de fixtures, el docs site bilingüe y el pipeline de release; cada uno tendrá su propio change posterior.

## Capabilities

### New Capabilities

- `platform/workspace`: estructura del workspace multi-proyecto, empaquetado APF de la librería, arranque del showcase, configuración base de Storybook, tooling de calidad y documentación/licenciamiento inicial.

### Modified Capabilities

- Ninguna.

## Impact

Afecta únicamente al nuevo repositorio `/home/potlitel/Trabajo/EICMA/Agrimpex/patterns-workspace`. Dependencias iniciales: Angular 20, TypeScript, `ng-packagr` a través de Angular CLI, Storybook compatible con Angular 20, ESLint, Tailwind como base de estilos y Yarn 4. No modifica `agrimpex-backoffice` ni consume APIs o datos de producción. La marca Vitral y el paquete `@vitral/patterns` quedan fijados en este change; la disponibilidad del scope `@vitral` en npm y la licencia definitiva se confirman antes del primer publish.
