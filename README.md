# Vitral Patterns Workspace

Workspace Angular 20 para la paleta de patterns reutilizables de la marca **Vitral**. Este repositorio concentra la librería publicable, el showcase de documentación y preview, los fixtures compartidos, Storybook y el tooling de calidad, con OpenSpec como fuente de especificaciones desde el primer commit.

Este bootstrap deja la estructura lista para extraer los primeros patterns. La API pública de la librería expone todavía exports placeholder temporales.

> **En una frase:** el taller ya está armado, con las herramientas instaladas y probadas; los muebles —los patterns reales— se construyen después.

## Cómo funciona el proyecto

El repositorio separa tres responsabilidades: la librería que se publica (`@vitral/patterns`), los datos de apoyo (`@vitral/fixtures`) y las aplicaciones que muestran y prueban ambos (`showcase` y Storybook). Dentro del workspace, los aliases de TypeScript conectan las fuentes sin pasar por npm. Solo `dist/patterns` es el artefacto destinado a publicarse.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"textColor": "#e2e8f0", "lineColor": "#94a3b8", "fontFamily": "ui-sans-serif, system-ui, sans-serif", "fontSize": "14px"}, "flowchart": {"nodeSpacing": 18, "rankSpacing": 26, "padding": 8, "subGraphTitleMargin": {"top": 6, "bottom": 4}}}}%%
flowchart TB
  subgraph SRC["🧩 Código fuente y consumidores internos"]
    PAT["projects/patterns<br/>@vitral/patterns<br/>Librería publicable"]
    FIX["libs/fixtures<br/>@vitral/fixtures<br/>Datos y escenarios"]
    SHO["projects/showcase<br/>App standalone<br/>Documentación y preview"]
    STO["Stories de Storybook<br/>projects/patterns/**/*.stories.ts"]
  end

  subgraph TOOLS["🛠️ Calidad, estilos y gobierno"]
    ESL["ESLint + angular-eslint<br/>TypeScript y plantillas"]
    TST["Karma + Jasmine<br/>Chrome headless"]
    TW["Tailwind 3.4<br/>showcase + Storybook"]
    OPS["OpenSpec<br/>config.yaml · specs · archive"]
  end

  subgraph BUILD["⚙️ Builds y artefactos"]
    BP["yarn build:patterns"]
    BF["yarn build:fixtures"]
    BS["yarn build:showcase"]
    BSB["yarn build:storybook"]
    DP["dist/patterns<br/>Angular Package Format<br/>FESM2022 + .d.ts + package.json"]
    DF["dist/fixtures<br/>Paquete de fixtures"]
    DS["dist/showcase/<br/>Sitio estático"]
    DSB["storybook-static/<br/>Catálogo estático"]
  end

  subgraph OUT["📦 Distribución e instalación"]
    NPM["Registro npm<br/>@vitral/patterns<br/>npm publish pendiente"]
    CONS["Proyecto Angular consumidor<br/>yarn add @vitral/patterns"]
    USE["import desde @vitral/patterns<br/>Angular 20 · peerDependencies"]
  end

  PAT --> SHO
  FIX --> SHO
  PAT --> STO
  FIX --> STO

  PAT --> BP
  FIX --> BF
  SHO --> BS
  STO --> BSB
  BP --> DP
  BF --> DF
  BS --> DS
  BSB --> DSB

  DP -.-> NPM
  NPM --> CONS
  CONS --> USE

  classDef source fill:#1e293b,stroke:#38bdf8,color:#f8fafc,stroke-width:2px
  classDef governance fill:#312e81,stroke:#a5b4fc,color:#eef2ff,stroke-width:2px
  classDef quality fill:#4c1d95,stroke:#c4b5fd,color:#f5f3ff,stroke-width:2px
  classDef styling fill:#9d174d,stroke:#f9a8d4,color:#fdf2f8,stroke-width:2px
  classDef buildNode fill:#075985,stroke:#7dd3fc,color:#f0f9ff,stroke-width:2px
  classDef artifact fill:#064e3b,stroke:#6ee7b7,color:#ecfdf5,stroke-width:2px
  classDef external fill:#78350f,stroke:#fcd34d,color:#fffbeb,stroke-width:2px

  class PAT,FIX,SHO,STO source
  class ESL,TST quality
  class TW styling
  class OPS governance
  class BP,BF,BS,BSB buildNode
  class DP,DF,DS,DSB artifact
  class NPM,CONS,USE external

  style SRC fill:#0f172a,stroke:#38bdf8,color:#e0f2fe,stroke-width:1.5px
  style TOOLS fill:#111827,stroke:#a78bfa,color:#ede9fe,stroke-width:1.5px
  style BUILD fill:#082f49,stroke:#7dd3fc,color:#e0f2fe,stroke-width:1.5px
  style OUT fill:#431407,stroke:#fcd34d,color:#fffbeb,stroke-width:1.5px
```

### Cómo leer el diagrama

- **Código fuente:** `projects/patterns` contiene lo que se publica; `libs/fixtures` aporta datos y escenarios; `projects/showcase` y las stories muestran el resultado. Hoy todo expone exports placeholder.
- **Aliases del workspace:** `@vitral/patterns` y `@vitral/fixtures` resuelven al código fuente dentro del repo, por eso `showcase` y Storybook compilan sin instalar nada desde npm.
- **Calidad:** ESLint revisa TypeScript y plantillas; Karma/Jasmine corren specs en Chrome headless; TypeScript estricto impide compilar errores de tipos. Se ejecutan con `yarn lint` y `yarn test`; todavía no hay CI que los automatice.
- **Estilos:** Tailwind 3.4 carga estilos globales en `showcase` y Storybook. La forma de distribuir estilos a consumidores externos se decide con el primer pattern.
- **Gobierno:** OpenSpec guarda el contexto y las reglas en `openspec/config.yaml`, el contrato vigente en `openspec/specs/` y los changes cerrados en `openspec/changes/archive/`. Se valida con `openspec validate --specs`.
- **Builds:** cada proyecto tiene su target; `yarn build:patterns` usa `ng-packagr` y genera Angular Package Format en `dist/patterns`. `dist/showcase` y `storybook-static` son sitios estáticos listos para hospedar.
- **Distribución:** `dist/patterns` es el único paquete pensado para publicarse en npm. El consumidor lo instala y lo importa; no instala `showcase` ni Storybook.

| Pieza | Ruta | Rol | Estado |
| --- | --- | --- | --- |
| `@vitral/patterns` | `projects/patterns/` | Librería publicable | Placeholder; lista para recibir patterns |
| `@vitral/fixtures` | `libs/fixtures/` | Datos y escenarios compartidos | Placeholder; uso interno del workspace |
| `showcase` | `projects/showcase/` | App Angular de documentación y preview | Funcional con placeholder |
| Storybook | `.storybook/` + stories | Catálogo aislado de patterns | Operativo con story smoke |
| OpenSpec | `openspec/` | Contexto, specs y changes | Inicializado; bootstrap archivado |

## Requisitos

- Node.js >= 20.19.0
- Yarn 4 (disponible vía Corepack; el proyecto fija `packageManager` en `package.json`)
- Chrome o Chromium instalado para los tests de Karma en modo headless

## Estructura

```text
patterns-workspace/
  projects/
    patterns/          # Librería publicable @vitral/patterns (ng-packagr)
    showcase/          # App Angular standalone de documentación y preview
  libs/
    fixtures/          # Librería compartida @vitral/fixtures (escenarios y datos fake)
  .storybook/          # Configuración de Storybook para Angular
  openspec/            # Specs, changes y contexto del proyecto
  tailwind.config.js   # Configuración base de Tailwind 3.4
```

Los aliases `@vitral/patterns` y `@vitral/fixtures` apuntan a los puntos de entrada de cada librería dentro del workspace. El build de `patterns` genera el paquete Angular Package Format en `dist/patterns`.

## Puesta en marcha

```bash
yarn install
```

## Comandos

| Comando | Descripción |
| --- | --- |
| `yarn start` | Sirve `showcase` en desarrollo (puerto 4200 por defecto) |
| `yarn build` | Compila `patterns`, `fixtures` y `showcase` |
| `yarn build:patterns` | Compila la librería `@vitral/patterns` en `dist/patterns` |
| `yarn build:fixtures` | Compila la librería `@vitral/fixtures` en `dist/fixtures` |
| `yarn build:showcase` | Compila la aplicación `showcase` |
| `yarn test` | Ejecuta los tests de Karma/Jasmine de forma no interactiva |
| `yarn lint` | Ejecuta ESLint con `angular-eslint` sobre el workspace |
| `yarn storybook` | Levanta Storybook en desarrollo (puerto 6006 por defecto) |
| `yarn build:storybook` | Genera el build estático de Storybook en `storybook-static/` |

## Cómo se convierte en un paquete instalable

Cuando hablamos de "instalable" no hablamos de un ejecutable de escritorio: hablamos de un paquete npm que otra aplicación Angular instala con npm o Yarn. El único paquete llamado a salir del repo es `@vitral/patterns`; `showcase`, Storybook y `@vitral/fixtures` son herramientas internas.

### 1. Compilar la librería

```bash
yarn build:patterns
```

`ng-packagr` toma `projects/patterns/src/public-api.ts`, compila la librería Angular y escribe el Angular Package Format en `dist/patterns/`:

- `package.json` con `name`, `version`, `peerDependencies` de Angular (`^20.3.0` para `@angular/common`, `@angular/core` y `@angular/forms`) y `sideEffects: false`.
- `fesm2022/vitral-patterns.mjs`: bundle ESM tree-shakeable.
- `index.d.ts`: tipos públicos para TypeScript.
- `README.md` y `.npmignore`.

### 2. Verificar el artefacto

```bash
yarn lint
yarn test
find dist/patterns -maxdepth 2 -type f
```

Antes de publicar hay que confirmar tres cosas: que el scope `@vitral` esté disponible en npm (si no, se usa el fallback `vitral-ng` o `vitral-ui`), que la licencia definitiva esté aprobada y que la versión en `projects/patterns/package.json` sea nueva. Todavía no se publicó nada.

### 3. Publicar en npm

Cuando esas definiciones estén cerradas y exista autenticación en el registro:

```bash
npm publish dist/patterns --access public
```

`dist/patterns` es el paquete completo que viaja al registro; `projects/patterns` es la fuente que lo genera. No se publica `showcase`, ni `fixtures`, ni `node_modules`. Para un registro privado, se usa el registry configurado por la organización. `npm pack dist/patterns --dry-run` permite inspeccionar el tarball antes de publicarlo.

### 4. Instalar y consumir

En una aplicación Angular 20:

```bash
yarn add @vitral/patterns
# o: npm install @vitral/patterns
```

```ts
// Mientras exista el placeholder del bootstrap:
import { PATTERNS_PLACEHOLDER } from '@vitral/patterns';
```

El consumidor ya aporta Angular (`@angular/core`, `@angular/common` y `@angular/forms`) porque son `peerDependencies`; npm/Yarn solo instala `tslib` como dependencia propia. Cuando entren los patterns reales, se exportarán desde `projects/patterns/src/public-api.ts`. La estrategia de estilos sigue pendiente: el paquete todavía no incluye CSS ni preset de Tailwind, así que el consumidor deberá aplicar lo que se defina con el primer pattern (preset propio o CSS precompilado). Hasta que existan patterns reales y se confirme el scope, este flujo es el plan de publicación, no un paquete ya disponible.

## Marca, paquete y licencia

- **Marca:** Vitral.
- **Paquete:** `@vitral/patterns`. La disponibilidad del scope `@vitral` en npm se confirma antes del primer publish; si no estuviera disponible, el fallback sin scope es `vitral-ng` o `vitral-ui`.
- **Licencia:** MIT provisional. La licencia definitiva se confirma antes de publicar el paquete.
- **Storybook:** usa `@storybook/angular` 10, compatible con Angular 20.
- **Estilos:** se incluye una base mínima de Tailwind 3.4 para `showcase` y Storybook. La estrategia de distribución de estilos de la librería (preset del consumidor o CSS precompilado) se decide con el primer pattern.

## OpenSpec

El contexto del proyecto vive en `openspec/config.yaml` y los artefactos se escriben en español. El change `bootstrap-patterns-workspace` está archivado en `openspec/changes/archive/2026-12-27-bootstrap-patterns-workspace/` y su contrato quedó consolidado en `openspec/specs/platform/workspace/spec.md`.

```bash
openspec validate --specs
```

Los próximos changes se crean en `openspec/changes/` y, al completarse, se archivan actualizando las specs principales.

Este repositorio no contiene nombres de clientes, secretos ni rutas internas de producción.
