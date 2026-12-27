# Design

## Context

Ver `proposal.md` para la motivación. El repositorio se crea desde cero en `/home/potlitel/Trabajo/EICMA/Agrimpex/patterns-workspace`, con OpenSpec 2.x ya inicializado (skills en `.agents/skills` y configuración en `openspec/config.yaml`). El backoffice de Agrimpex es solo una referencia de stack (Angular 20, Spartan, Tailwind, Yarn 4) y fuente futura de componentes; en este change no se copia código suyo.

Restricciones que condicionan el diseño: la v1 de la paleta se ata a Angular 20+ y Spartan/Tailwind, la estrategia de extracción será literal con mínimos de librería, y la publicación en npm queda condicionada a la disponibilidad del scope `@vitral` y a revisión legal.

## Goals / Non-Goals

**Goals:**

- Dejar un workspace Angular 20 reproducible con tres proyectos: librería publicable, showcase y fixtures compartidos.
- Validar temprano el empaquetado APF de la librería y el consumo desde el showcase.
- Tener Storybook y tooling de calidad funcionando como base para las stories y tests de los patterns.
- Dejar el repositorio y su OpenSpec listos para los changes meta siguientes y para la extracción del multi-select.

**Non-Goals:**

- No extraer componentes del backoffice ni crear patterns todavía.
- No implementar el core de i18n, la capa foundation con Spartan, los tokens semánticos ni el sistema de escenarios.
- No construir el docs site bilingüe, el playground, el pipeline de release ni la publicación en npm.
- No cerrar la disponibilidad del scope npm `@vitral` ni la licencia definitiva.
- No definir aún si Tailwind se distribuye como CSS precompilado o como preset del consumidor.

## Decisions

### 1. Angular CLI workspace multi-proyecto + ng-packagr

Se usa un workspace de Angular CLI 20 con `ng-packagr` para la librería. Es la herramienta oficial para producir Angular Package Format (FESM2022, `.d.ts`, metadata de Ivy parcial, secondary entry points y validación de peer dependencies) y evita introducir Nx en v1. Alternativa descartada: Nx, que suma herramientas y conceptos para un equipo inicial de una persona; se puede migrar más adelante si aparece necesidad de caché o generadores.

### 2. Yarn 4 con `nodeLinker: node-modules`

Se mantiene Yarn 4 como gestor de paquetes por coherencia con el stack actual. Se usa `node-modules` en lugar de PnP para evitar fricción con Angular CLI, Storybook y herramientas que esperan `node_modules` real. Node 20.19+ como base compatible con Angular 20 y OpenSpec.

### 3. Layout de proyectos y aliases

```text
patterns-workspace/
  projects/
    patterns/          # librería publicable, ng-packagr
    showcase/          # app Angular: docs site + playground
  libs/
    fixtures/          # librería compartida de escenarios fake
  .storybook/          # configuración de Storybook
  openspec/            # specs, changes y config
```

`fixtures` vive como librería Angular CLI en `libs/fixtures` para poder importarse desde `showcase` y Storybook con el alias `@vitral/fixtures`. `patterns` se importa como `@vitral/patterns`. Cada pattern futuro será un secondary entry point con su propio `ng-package.json`; en bootstrap solo se crea el entrypoint principal con un export placeholder mínimo para verificar el consumo.

Alternativa descartada: poner todo en `projects/`; se prefiere `libs/` para separar lo publicado de lo interno.

### 4. Marca Vitral, paquete y metadatos

El paquete se llamará `@vitral/patterns` bajo la marca Vitral, con `peerDependencies` de Angular (core/common/forms) y sin dependencias de aplicación. El scope `@vitral` se verifica al crear la cuenta u organización npm; si no está disponible, el fallback sin scope es `vitral-ng` o `vitral-ui` (libres al momento de la consulta). La licencia MIT queda provisional y el README deja constancia de ambos pendientes. La librería se configura como `sideEffects: false` y strict mode.

### 5. Storybook raíz + showcase separados por rol

Storybook se configura en la raíz con `@storybook/angular` (versión compatible con Angular 20 al momento de implementar), stories en `projects/patterns/**/*.stories.ts` y una story smoke. El showcase existe como app Angular con ruta placeholder; su contenido bilingüe/playground llega en changes posteriores. Storybook consume los mismos estilos globales base que el showcase.

### 6. Tailwind base sin cerrar la estrategia de distribución

En bootstrap se instala Tailwind 3.4 y se configura una base mínima para que showcase y Storybook tengan estilos. La decisión de distribuir la librería con CSS precompilado y/o preset Tailwind se valida en el primer pattern (multi-select), no aquí; por eso la librería no publica estilos definitivos en este change ni depende todavía de Spartan.

### 7. Tooling de calidad

TypeScript estricto en todo el workspace, ESLint con `angular-eslint`, scripts raíz para `build`, `test`, `lint`, `storybook` y `build:storybook`. El runner de tests es el por defecto de Angular 20 (Karma/Jasmine) para evitar dependencias experimentales; se evaluará Vitest si aparece necesidad. Se agregan specs smoke mínimos en librería y showcase para que `test` tenga sentido desde el inicio.

### 8. OpenSpec y documentación desde el primer commit

OpenSpec 2.x queda configurado con contexto en español y skills del agente en `.agents/skills`. `openspec/config.yaml` incluirá el stack, la convención de artefactos en español y las reglas de v1 (extracción literal, patterns-first, sin acoplar la librería a GraphQL ni a Agrimpex). El primer commit incluye la configuración de OpenSpec, README, LICENSE MIT provisional, `.gitignore` y el scaffold. Los changes meta posteriores reutilizan esta base sin tocar `agrimpex-backoffice`.

## Risks / Trade-offs

- [Scope npm `@vitral` y licencia a confirmar] → Verificar la disponibilidad del scope al crear la cuenta u organización npm, con `vitral-ng`/`vitral-ui` como fallback sin scope, y confirmar legal antes del primer publish; el paquete no se publica en este change.
- [Compatibilidad Storybook ↔ Angular 20] → Fijar versiones compatibles al implementar y verificar `build:storybook` como criterio de aceptación; si hay incompatibilidad, usar la versión soportada más reciente.
- [Tests con navegador headless] → Usar una spec smoke mínima y documentar el requisito de Chrome/Chromium; si el entorno no lo soporta, ajustar el runner en un change posterior.
- [Estrategia Tailwind sin decidir] → No acoplar la librería a un preset ni a CSS precompilado todavía; resolverlo con el primer pattern y sus criterios de consumo.
- [Export placeholder en la API pública] → Es temporal y el paquete aún no está publicado; se reemplaza cuando entren los primeros patterns (0.x).
- [Herramienta de workspace] → Si el repo crece y la CLI se queda corta, Nx es la ruta de escape; no se introduce ahora para minimizar superficie.

## Migration Plan

No hay migración: es un repositorio nuevo y `agrimpex-backoffice` queda intacto. Rollback: borrar el repositorio o revertir el primer commit, sin impacto en producción. Al archivar el change, la spec consolidada queda en `openspec/specs/platform/workspace/spec.md`.

## Open Questions

- Disponibilidad del scope `@vitral` en npm: se verifica antes de crear la cuenta u organización; si no está libre, se usa `vitral-ng` o `vitral-ui` como fallback sin scope.
- Licencia definitiva y permiso legal de la empresa para código derivado: se confirma antes de publicar; no bloquea el bootstrap.
- Estrategia de distribución de estilos Tailwind: se decide con el primer pattern.
