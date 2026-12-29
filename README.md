# Vitral Patterns Workspace

Workspace Angular 20 para la paleta de patterns reutilizables de la marca **Vitral**. Este repositorio concentra la librería publicable, el showcase de documentación y preview, los fixtures compartidos, Storybook y el tooling de calidad, con OpenSpec como fuente de especificaciones desde el primer commit.

El workspace ya tiene su primer pattern real: la API pública de la librería incluye `VitralMultiSelect` (`multi-select`) en `@vitral/patterns`, además del core i18n (`@vitral/patterns/i18n`), su puente opcional a ngx-translate (`@vitral/patterns/ngx-translate`), la capa foundation (`@vitral/patterns/foundation`) y el CSS precompilado (`@vitral/patterns/styles.css`). El showcase es el sitio de documentación y preview bilingüe que consume todo lo anterior, con ficha y playground en `/patterns/multi-select`.

> **En una frase:** el taller está armado y el primer mueble —`VitralMultiSelect`— ya está terminado, documentado y probado; los siguientes patterns se construyen sobre esa base.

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
    TW["Tailwind 3.4<br/>showcase + Storybook<br/>tokens y preset compartidos"]
    OPS["OpenSpec<br/>config.yaml · specs · archive"]
  end

  subgraph BUILD["⚙️ Builds y artefactos"]
    BP["yarn build:patterns"]
    BF["yarn build:fixtures"]
    BS["yarn build:showcase"]
    BSB["yarn build:storybook"]
    DP["dist/patterns<br/>Angular Package Format<br/>FESM2022 + .d.ts + styles.css + package.json"]
    DF["dist/fixtures<br/>Paquete de fixtures"]
    DS["dist/showcase/<br/>Sitio estático"]
    DSB["storybook-static/<br/>Catálogo estático"]
  end

  subgraph OUT["📦 Distribución e instalación"]
    NPM["Registro npm<br/>@vitral/patterns<br/>publicación deshabilitada"]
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

- **Código fuente:** `projects/patterns` contiene lo que se publica; `libs/fixtures` aporta datos y escenarios; `projects/showcase` y las stories muestran el resultado. El primer pattern real es `VitralMultiSelect` (`multi-select`), acompañado por la capa foundation de UI, el core i18n, su puente opcional y el CSS precompilado; el showcase documenta el pattern con ficha, playground y snippets.
- **Aliases del workspace:** `@vitral/patterns` (y sus entry points `@vitral/patterns/foundation`, `@vitral/patterns/i18n` y `@vitral/patterns/ngx-translate`) y `@vitral/fixtures` resuelven al código fuente dentro del repo, por eso `showcase` y Storybook compilan sin instalar nada desde npm.
- **Calidad:** ESLint revisa TypeScript y plantillas e impone la frontera de foundation y ngx-translate; Karma/Jasmine corren specs en Chrome headless; TypeScript estricto impide compilar errores de tipos. `yarn test` incluye además el chequeo de fronteras de i18n en Node. Se ejecutan con `yarn lint` y `yarn test`; el workflow de CI (`.github/workflows/ci.yml`) los automatiza en pull requests y push a `main` junto con build, Storybook, verificación y empaquetado, sin secretos ni publicación.
- **Estilos:** Tailwind 3.4 consume en `showcase` y Storybook el mismo archivo de tokens (`projects/patterns/styles/tokens.css`) y el preset compartido (`projects/patterns/tailwind.preset.js`) que la librería; el consumidor externo recibe CSS precompilado en `@vitral/patterns/styles.css`.
- **Gobierno:** OpenSpec guarda el contexto y las reglas en `openspec/config.yaml`, el contrato vigente en `openspec/specs/` y los changes cerrados en `openspec/changes/archive/`. Se valida con `openspec validate --specs`.
- **Builds:** cada proyecto tiene su target; `yarn build:patterns` usa `ng-packagr` y genera Angular Package Format más `styles.css` en `dist/patterns`. `dist/showcase/browser` y `storybook-static` son sitios estáticos listos para hospedar.
- **Distribución:** `dist/patterns` es el único paquete pensado para publicarse en npm. El consumidor lo instala y lo importa; no instala `showcase` ni Storybook. El versionado con Changesets, el CI, el PR de versiones y la publicación manual protegida están documentados en [`RELEASING.md`](RELEASING.md); la publicación está deshabilitada por defecto y todavía no se publicó nada.

| Pieza | Ruta | Rol | Estado |
| --- | --- | --- | --- |
| `@vitral/patterns` | `projects/patterns/` | Librería publicable | `VitralMultiSelect` + foundation + i18n; primer pattern público |
| `@vitral/fixtures` | `libs/fixtures/` | Datos y escenarios compartidos | Escenarios demo y factories deterministas; paquete privado de uso interno |
| `showcase` | `projects/showcase/` | App Angular de documentación y preview | Sitio bilingüe con shell, guía, catálogo, laboratorio y playground |
| Storybook | `.storybook/` + stories | Laboratorio interno de patterns, foundation, i18n y escenarios | Operativo con `Patterns/MultiSelect`, historias tipadas, axe y Playwright |
| Release | `.changeset/`, `.github/workflows/`, `scripts/` | Versionado, CI, empaquetado y publicación manual protegida | Pipeline listo; publicación deshabilitada |
| OpenSpec | `openspec/` | Contexto, specs y changes | Inicializado; bootstrap archivado |

## Requisitos

- Node.js >= 20.19.0
- Yarn 4 (disponible vía Corepack; el proyecto fija `packageManager` en `package.json`)
- Chrome o Chromium instalado para los tests de Karma en modo headless
- Chromium de Playwright para `yarn test:storybook` (instalar con `npx playwright install chromium`)

## Estructura

```text
patterns-workspace/
  projects/
    patterns/          # Librería publicable @vitral/patterns (ng-packagr)
      foundation/      # Secondary entry point @vitral/patterns/foundation
      styles/          # tokens.css y entrada library.css del CSS precompilado
      tailwind.preset.js  # Preset Tailwind compartido con showcase y Storybook
    showcase/          # App Angular standalone de documentación y preview
  libs/
    fixtures/          # Librería compartida @vitral/fixtures (escenarios y datos fake)
  scripts/
    build-patterns-styles.js  # Genera dist/patterns/styles.css tras ng build patterns
    verify-package.mjs  # Verifica manifiesto, exports, archivos y tarball real
    pack-package.mjs    # Genera tarball y checksum en dist/release sin publicar
    publish-package.mjs # Publica dist/patterns con npm y crea el tag, con guarda previa
  .changeset/          # Configuración de Changesets para @vitral/patterns
  .github/workflows/   # CI, PR de versiones y release manual protegido
  .storybook/          # Configuración de Storybook para Angular
  openspec/            # Specs, changes y contexto del proyecto
  RELEASING.md         # Gates legales, verificación, publicación manual y rollback
  tailwind.config.js   # Configuración Tailwind 3.4 del workspace (consume el preset)
  THIRD_PARTY_NOTICES.md  # Licencias y atribuciones de piezas de terceros
```

Los aliases `@vitral/patterns` (con sus entry points `foundation`, `i18n` y `ngx-translate`) y `@vitral/fixtures` apuntan a los puntos de entrada de cada librería dentro del workspace. El build de `patterns` genera el paquete Angular Package Format y `styles.css` en `dist/patterns`.

## Puesta en marcha

```bash
yarn install
npx playwright install chromium
```

El segundo comando descarga el Chromium que usa `yarn test:storybook`; alcanza con ejecutarlo una vez por máquina.

## Comandos

| Comando | Descripción |
| --- | --- |
| `yarn start` | Sirve `showcase` en desarrollo (puerto 4200 por defecto) |
| `yarn build` | Compila `patterns`, `fixtures` y `showcase` |
| `yarn build:patterns` | Compila la librería `@vitral/patterns` y genera `dist/patterns/styles.css` |
| `yarn build:fixtures` | Compila la librería `@vitral/fixtures` en `dist/fixtures` |
| `yarn build:showcase` | Compila la aplicación `showcase` |
| `yarn test` | Ejecuta el chequeo de fronteras i18n y los tests de Karma/Jasmine de forma no interactiva |
| `yarn lint` | Ejecuta ESLint con `angular-eslint` sobre el workspace |
| `yarn storybook` | Levanta Storybook en desarrollo (puerto 6006 por defecto) |
| `yarn build:storybook` | Genera el build estático de Storybook en `storybook-static/` |
| `yarn test:storybook` | Construye Storybook, sirve `storybook-static` en local y ejecuta todas las historias con Playwright headless (incluye `play` y axe) |
| `yarn changeset` | Crea un changeset para `@vitral/patterns` (`yarn changeset --empty` si no requiere release) |
| `yarn release:version` | Aplica los changesets y actualiza versión y `CHANGELOG.md` de `projects/patterns` |
| `yarn release:verify` | Verifica manifiesto, exports, archivos y tarball real de `dist/patterns` sin publicar |
| `yarn release:pack` | Genera `.tgz` y checksum SHA-256 en `dist/release/` sin publicar |
| `yarn release:check` | Ejecuta lint, tests, build, Storybook, verificación y empaquetado en local sin publicar |
| `yarn release:publish` | Publica `dist/patterns` con `npm publish` y crea el tag de versión, con guarda de aprobación, token y verificación previa; se usa solo desde el workflow manual |

## Showcase (sitio de documentación)

`projects/showcase` es un sitio Angular standalone, bilingüe (`es` por defecto, `en`) y con tema claro inicial. El shell aporta landmarks, skip link, foco gestionado al navegar y controles accesibles de locale y tema; las rutas se cargan de forma lazy:

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio con accesos a guía, catálogo y laboratorio |
| `/guia` | Guía de consumo: instalación, `styles.css`, i18n, testing y puente `ngx-translate` |
| `/patterns` | Catálogo alimentado por el registro `VITRAL_PATTERN_DOCS`; la app registra `multiSelectPatternDoc` y mantiene estado vacío accesible si el registro no tiene documentos |
| `/patterns/:id` | Ficha con descripción, playground conectado a fixtures y snippets; `/patterns/multi-select` muestra el primer pattern; id inexistente muestra 404 |
| `/laboratorio` | Demo de plataforma con `demoScenarios` de `@vitral/fixtures` y foundation |
| `**` | Página 404 accesible con enlaces al inicio y al catálogo |

La guía completa del showcase vive en [`projects/showcase/README.md`](projects/showcase/README.md): comandos (`yarn start`, `yarn build:showcase`, `yarn test`, `yarn lint`), arquitectura de contenido bilingüe (`src/app/content` con `ShowcaseContentService` derivado de `VitralI18nService.locale`), contrato `PatternDoc`/`PlaygroundControl`/`PatternPreview`, registro `VITRAL_PATTERN_DOCS`, cómo agregar escenarios de un pattern desde `libs/fixtures` y fallback de SPA para hosting estático. El build de producción queda en `dist/showcase/browser/` y debe servirse reescribiendo rutas desconocidas a `/index.html` para que funcionen los deep links.

## Storybook (laboratorio interno)

Storybook 10.6 con `@storybook/angular` sobre Angular 20 y builder Webpack es el laboratorio interno de Vitral. Registra `@storybook/addon-docs`, `@storybook/addon-a11y` y `@storybook/addon-themes`; no usa el paquete legacy de essentials (eliminado en Storybook 10) ni la integración de Vitest (requiere Angular 21/Vite). La guía completa vive en [`.storybook/README.md`](.storybook/README.md), incluida la sección [Qué logramos con este laboratorio](.storybook/README.md#qué-logramos-con-este-laboratorio).

Las historias del primer pattern (`Patterns/MultiSelect`) ya se revisan y prueban en este laboratorio y sirven como referencia de onboarding. Cada pattern nuevo debe sumar sus propias historias junto a su componente siguiendo las convenciones de la guía; el catálogo y las pruebas automáticas ya están preparados para recibirlas.

### Ejecución y Playwright

```bash
yarn storybook        # desarrollo en http://localhost:6006
yarn build:storybook  # catálogo estático en storybook-static/
npx playwright install chromium  # una vez por máquina, requisito de yarn test:storybook
yarn test:storybook   # build + servidor local + test-runner headless en todas las historias
```

`yarn test:storybook` construye Storybook, sirve `storybook-static` en `127.0.0.1:6006` (configurable con `STORYBOOK_PORT`), espera el puerto, ejecuta `@storybook/test-runner` con Playwright headless y detiene el servidor al terminar; cualquier fallo de `play` o de accesibilidad devuelve código distinto de cero. CI (`.github/workflows/ci.yml`) y el workflow manual de release (`.github/workflows/release.yml`) ejecutan este comando como gate de calidad; la publicación sigue deshabilitada hasta completar los gates de [`RELEASING.md`](RELEASING.md).

### Globals, i18n y tema

- La toolbar expone `locale` (`es` inicial / `en`) y `theme` (`light` inicial / `dark`).
- El decorator global provee `provideVitralI18n()` y un wrapper sincroniza el global `locale` con `VitralI18nService.setLocale()` y `document.documentElement.lang`.
- `withThemeByClassName` aplica la clase `.dark` sobre `<html>`; las historias usan los tokens compartidos (`projects/patterns/styles/tokens.css`) y clases semánticas, sin duplicar variables ni colores hardcodeados en `.storybook`.
- `parameters.a11y.test = 'error'` hace bloqueantes las violaciones de axe.

### Convenciones de historias

- Usar CSF tipado con `Meta`/`StoryObj` y exports explícitos; las historias viven junto a su componente o en `projects/patterns/src/stories/` (`projects/patterns/**/*.stories.ts`), quedan excluidas de `dist/patterns` y no agregan dependencias a `projects/patterns/package.json`.
- Los textos salen de `@vitral/patterns/i18n` y reaccionan al locale activo; los componentes, de `@vitral/patterns` o `@vitral/patterns/foundation`; los escenarios, de `demoScenarios` o `multiSelectScenarios` en `@vitral/fixtures` resueltos por id.
- No se permiten marcadores temporales, copias locales de datos ni llamadas de red (`fetch`, `HttpClient`, URLs externas).
- Las interacciones usan `play` y utilidades de `storybook/test` (`expect`, `userEvent`, `fn`); ver `Platform/Foundation/Button › Interactive`. La historia `Platform/Lab/Theme › Theme Smoke` compara `getComputedStyle` antes y después de `.dark`.
- Criterios de accesibilidad: iconos decorativos con `aria-hidden` cuando acompañan texto; iconos o botones solo-icono con nombre accesible (`[label]` en `VitralIcon`). El fallo de axe o de una aserción se depura desde el panel correspondiente o con el enlace que imprime el runner.

## Cómo se convierte en un paquete instalable

Cuando hablamos de "instalable" no hablamos de un ejecutable de escritorio: hablamos de un paquete npm que otra aplicación Angular instala con npm o Yarn. El único paquete llamado a salir del repo es `@vitral/patterns`; `showcase`, Storybook y `@vitral/fixtures` son herramientas internas.

### 1. Compilar la librería

```bash
yarn build:patterns
```

`ng-packagr` toma `projects/patterns/src/public-api.ts`, compila la librería Angular y escribe el Angular Package Format en `dist/patterns/`:

- `package.json` con `name`, `version`, `exports` para `./foundation`, `./i18n`, `./ngx-translate` y `./styles.css`, `peerDependencies` de Angular (`^20.3.0` para `@angular/common`, `@angular/core` y `@angular/forms`) y de UI de foundation (`@angular/cdk`, `@ng-icons/core`, `@ng-icons/lucide`, `@spartan-ng/brain`), el peer opcional `@ngx-translate/core` (`>=16 <18` con `peerDependenciesMeta`), las dependencias de runtime `clsx`, `tailwind-merge` y `tslib`, y `sideEffects: false`.
- `fesm2022/vitral-patterns.mjs`: bundle ESM tree-shakeable del entry point principal.
- `fesm2022/vitral-patterns-foundation.mjs` y `foundation/index.d.ts`: wrappers y tipos propios de la capa foundation.
- `fesm2022/vitral-patterns-i18n.mjs` e `i18n/index.d.ts`: core i18n sin dependencia de ngx-translate.
- `fesm2022/vitral-patterns-ngx-translate.mjs` y `ngx-translate/index.d.ts`: puente opcional a ngx-translate.
- `styles.css`: tokens `--vitral-*` y utilidades usadas por la librería, sin preflight de Tailwind.
- `index.d.ts`: tipos públicos para TypeScript.
- `README.md` y `.npmignore`.

### 2. Verificar y empaquetar el artefacto

```bash
yarn release:verify
yarn release:pack
```

`yarn release:verify` revisa `dist/patterns` (manifiesto, peers, exports, archivos requeridos y contenido real del tarball con `npm pack --dry-run --json`). `yarn release:pack` deja el `.tgz` y su checksum SHA-256 en `dist/release/` sin publicar; `yarn release:check` ejecuta todos los gates locales (lint, tests, build, Storybook, verificación y empaquetado). El tarball se puede inspeccionar con `tar -tzf dist/release/*.tgz` y su checksum validar con `cd dist/release && sha256sum -c *.sha256`.

Antes de publicar hay que completar los gates de [`RELEASING.md`](RELEASING.md): confirmar la disponibilidad del scope `@vitral` en npm (si no, se usa el fallback `vitral-ng` o `vitral-ui`), aprobar la licencia definitiva, obtener el permiso legal para publicar código derivado del backoffice y revisar `THIRD_PARTY_NOTICES.md`. Todavía no se publicó nada.

### 3. Publicar en npm (manual y protegido)

La publicación solo se realiza mediante el workflow manual `.github/workflows/release.yml`, documentado en [`RELEASING.md`](RELEASING.md): el PR de versiones debe estar fusionado en `main`, el environment `npm-release` debe tener required reviewers y el secret `NPM_TOKEN`, la variable `VITRAL_NPM_PUBLISH_ENABLED` debe estar en `true` y el workflow se dispara con `mode=publish` desde `main`. El job `verify` ejecuta primero los gates (lint, tests, build, Storybook, verificación y empaquetado); recién después el job `publish` pide aprobación del environment, descarga `dist/patterns` y ejecuta `node scripts/publish-package.mjs`, que vuelve a verificar el paquete, exige `VITRAL_RELEASE_APPROVED=true` y token, publica `dist/patterns` con `npm publish --access public --ignore-scripts`, crea el tag anotado `@vitral/patterns@<versión>` y deja que el workflow lo empuje a `origin`. No hay triggers automáticos de publicación ni credenciales en el repositorio.

`dist/patterns` es el paquete completo que viaja al registro y `projects/patterns` es la fuente que lo genera. No se publica `showcase`, ni `fixtures`, ni `node_modules`. Por defecto el workflow de release corre en modo `verify` y el job de publicación no se ejecuta; hasta que se habiliten los gates, la publicación permanece deshabilitada.

### 4. Instalar y consumir

En una aplicación Angular 20:

```bash
yarn add @vitral/patterns
# o: npm install @vitral/patterns
```

```ts
import {
  VitralMultiSelect,
  type VitralMultiSelectItem,
  type VitralMultiSelectValue,
} from '@vitral/patterns';
import { VitralButton, VitralIcon } from '@vitral/patterns/foundation';
import { VitralI18nService, provideVitralI18n } from '@vitral/patterns/i18n';
```

El consumidor ya aporta Angular (`@angular/core`, `@angular/common` y `@angular/forms`) porque son `peerDependencies`, y debe aportar los peers de UI de foundation (`@angular/cdk`, `@ng-icons/core`, `@ng-icons/lucide` y `@spartan-ng/brain`); npm/Yarn instala como dependencias propias `tslib`, `clsx` y `tailwind-merge`. Quien use el puente debe aportar además `@ngx-translate/core` (`>=16 <18`); el core i18n y los patterns no lo requieren. El primer pattern exportado es `VitralMultiSelect` desde `projects/patterns/src/public-api.ts`; su ficha bilingüe está en `/patterns/multi-select` del showcase. Para los estilos, el consumidor importa `@vitral/patterns/styles.css` una sola vez; no necesita Tailwind como dependencia de runtime ni agregar la librería a su `content`. La publicación en npm sigue pendiente de confirmar el scope y completar los gates de [`RELEASING.md`](RELEASING.md).

## Foundation (capa técnica de UI)

`@vitral/patterns/foundation` es la frontera técnica de UI de la librería. Concentra los wrappers propios (`VitralButton`, `VitralIcon`), los tokens semánticos y las dependencias de UI de terceros. Los patterns consumen estos wrappers y utilidades; los consumidores finales usan los patterns publicados y el CSS de `@vitral/patterns/styles.css`, no foundation directamente.

Para entender qué se logró con el change y qué queda fuera de su alcance, ver [`docs/foundation-layer.md`](docs/foundation-layer.md).

### Frontera y regla de no importar UI de terceros en patterns

- Los archivos de `projects/patterns` fuera de `projects/patterns/foundation` (excepto stories) **no deben importar** `@spartan-ng/*`, `@ng-icons/*` ni `@angular/cdk*`. Si un pattern necesita un botón, icono, overlay o utilidad de UI, se agrega o amplía un wrapper en foundation y el pattern consume ese wrapper.
- Solo `projects/patterns/ngx-translate` puede importar `@ngx-translate/*`; ningún archivo de la librería puede importar `@ngx-translate/http-loader`.
- La regla de ESLint `no-restricted-imports` hace fallar `yarn lint` ante imports prohibidos. La API pública de foundation expone tipos propios (`VitralButtonVariant`, `VitralButtonSize`, `VitralButtonType`, `VitralIconName`, `VitralIconSize`) y no reexporta tipos de Spartan, ng-icons ni CDK.

```ts
import { VitralButton, VitralIcon } from '@vitral/patterns/foundation';
```

```html
<vitral-button variant="default" size="default" (click)="guardar()">
  <vitral-icon name="check" size="sm" />
  Guardar
</vitral-button>
<vitral-button loading aria-busy="true">Cargando…</vitral-button>
<vitral-icon name="search" size="lg" label="Buscar" />
```

### Tokens semánticos

La fuente única de tokens vive en `projects/patterns/styles/tokens.css`, con valores en canales HSL para el tema claro (`:root`) y el oscuro (`.dark`). El preset compartido `projects/patterns/tailwind.preset.js` mapea las variables `--vitral-*` a clases semánticas de Tailwind, de modo que las plantillas conservan los nombres de clases de los componentes de referencia y las variables no colisionan con las de la aplicación consumidora.

| Variable CSS | Clases Tailwind | Uso |
| --- | --- | --- |
| `--vitral-background`, `--vitral-foreground` | `bg-background`, `text-foreground` | Fondo y texto base |
| `--vitral-card`, `--vitral-card-foreground` | `bg-card`, `text-card-foreground` | Superficies tipo tarjeta |
| `--vitral-popover`, `--vitral-popover-foreground` | `bg-popover`, `text-popover-foreground` | Superficies emergentes |
| `--vitral-muted`, `--vitral-muted-foreground` | `bg-muted`, `text-muted-foreground` | Texto y fondos atenuados |
| `--vitral-accent`, `--vitral-accent-foreground` | `bg-accent`, `text-accent-foreground` | Estados hover/acento |
| `--vitral-primary`, `--vitral-primary-foreground` | `bg-primary`, `text-primary-foreground`, `border-primary` | Marca principal |
| `--vitral-secondary`, `--vitral-secondary-foreground` | `bg-secondary`, `text-secondary-foreground` | Acción secundaria |
| `--vitral-destructive`, `--vitral-destructive-foreground` | `bg-destructive`, `text-destructive-foreground` | Acciones destructivas |
| `--vitral-border` | `border-border` | Bordes de superficies |
| `--vitral-input` | `border-input` | Bordes de controles |
| `--vitral-ring` | `ring-ring` | Anillos de foco |
| `--vitral-radius` | `rounded-lg`, `rounded-md`, `rounded-sm` | Radio base y derivados |
| `--vitral-font-sans` | `font-sans` | Tipografía base |

### Tema claro/oscuro y sobrescritura de tokens

El tema oscuro se activa agregando la clase `dark` al elemento raíz (`document.documentElement.classList.add('dark')` o `class="dark"` en el contenedor raíz). El preset usa `darkMode: 'selector'` de Tailwind 3.4; los valores de `.dark` sobrescriben `:root`, por lo que un wrapper de foundation actualiza su apariencia sin recompilar CSS. Un consumidor también puede redefinir cualquier variable `--vitral-*` en un contenedor para personalizar ese subárbol sin tocar el CSS de la librería:

```css
:root {
  --vitral-primary: 262 83% 58%;
}

.mi-contenedor {
  --vitral-background: 210 40% 96%;
}
```

### Importar `@vitral/patterns/styles.css`

`yarn build:patterns` genera `dist/patterns/styles.css` y lo expone como `@vitral/patterns/styles.css`. El archivo contiene los tokens y solo las utilidades usadas por la librería; **no incluye el preflight de Tailwind**, así que no resetea los estilos base de la aplicación consumidora. El consumidor no necesita Tailwind ni agregar la librería a su `content`:

```json
{
  "styles": ["node_modules/@vitral/patterns/styles.css", "src/styles.scss"]
}
```

```scss
/* Alternativa si el bundler resuelve exports de paquetes en CSS: */
@import '@vitral/patterns/styles.css';
```

Importar `styles.css` una sola vez antes de los estilos propios que necesiten sobrescribir utilidades. Tailwind no es dependencia de runtime; se usa en el workspace para generar el CSS y para compilar showcase y Storybook con el mismo preset y tokens.

### Cómo agregar wrappers e iconos

1. Crear el wrapper o directiva en `projects/patterns/foundation/src/lib/`, importar las dependencias de UI solo dentro de foundation y exportar el símbolo y sus tipos propios desde `projects/patterns/foundation/src/public-api.ts`.
2. Usar clases Tailwind estáticas completas en plantillas (sin concatenar nombres dinámicamente) y evitar `@apply` en estilos de componente; los tokens se consumen con las clases semánticas del preset.
3. Para un icono nuevo, importarlo de `@ng-icons/lucide` en `projects/patterns/foundation/src/lib/icon/vitral-icon.ts`, agregar el nombre lógico a `VitralIconName` y al registro `VITRAL_ICON_REGISTRY`; los patterns siguen usando `<vitral-icon name="...">` sin importar `@ng-icons/*`.
4. Agregar specs en `projects/patterns/foundation/src/**/*.spec.ts`, actualizar `THIRD_PARTY_NOTICES.md` si se adapta código o assets de terceros y ejecutar `yarn build:patterns` para regenerar `dist/patterns/styles.css`, bundles y declaraciones.

La guía detallada de foundation y del resto de `@vitral/patterns` está en `projects/patterns/README.md`.

## Patterns (`@vitral/patterns`)

### `VitralMultiSelect` (`multi-select`)

`VitralMultiSelect` es un componente standalone (`OnPush`, `ControlValueAccessor`) para selección múltiple con búsqueda, chips, contador y Reactive Forms. La guía completa de API, i18n y estilos está en [`projects/patterns/README.md`](projects/patterns/README.md); la ficha interactiva vive en `/patterns/multi-select` del showcase.

```ts
import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  VitralMultiSelect,
  type VitralMultiSelectItem,
  type VitralMultiSelectValue,
} from '@vitral/patterns';

@Component({
  selector: 'app-ports',
  imports: [ReactiveFormsModule, VitralMultiSelect],
  template: `
    <vitral-multi-select
      [items]="ports()"
      bindLabel="name"
      bindValue="id"
      ariaLabel="Puertos"
      [formControl]="portsControl"
    />
  `,
})
export class PortsComponent {
  readonly ports = signal<readonly VitralMultiSelectItem[]>([
    { id: 'ar-bue', name: 'Buenos Aires' },
    { id: 'cl-scl', name: 'Santiago' },
  ]);
  readonly portsControl = new FormControl<VitralMultiSelectValue[]>([], {
    nonNullable: true,
  });
}
```

| Input/Output | Default | Rol |
| --- | --- | --- |
| `items` (requerido) | — | Lista de objetos; lee label y valor mediante `bindLabel`/`bindValue` |
| `bindLabel` | `'name'` | Propiedad visible de cada ítem |
| `bindValue` | `'id'` | Propiedad `string \| number` que se emite |
| `placeholder` | `undefined` | Si está vacío usa `vitral.multiSelect.placeholder` |
| `ariaLabel` | `undefined` | Contexto accesible del trigger; el nombre final incluye el texto visible |
| `selectionChange` | — | Emite el arreglo de valores seleccionados |

El pattern usa claves `vitral.multiSelect.*` (`placeholder`, `selectedCount`, `noItems`, `removeItem`, `listLabel`) y `vitral.common.search`, resueltas con `VitralI18nService` y reactivas al locale. Sus estilos son clases semánticas y tokens de foundation incluidos en `@vitral/patterns/styles.css`; los iconos salen de `VitralIcon`.

## Fixtures y escenarios (`@vitral/fixtures`)

`@vitral/fixtures` es la fuente común de escenarios y datos fake que consumen `showcase`, Storybook y los tests. Es un paquete privado (`"private": true`): no se publica y no forma parte de `dist/patterns`. El código publicado de `projects/patterns` (excluyendo stories y specs) no debe importar `@vitral/fixtures` ni declararlo como dependencia; la única dirección permitida es `fixtures → tipos públicos de @vitral/patterns` con `import type`. La guía completa está en [`libs/fixtures/README.md`](libs/fixtures/README.md).

### Contrato de escenarios

```ts
import type { VitralScenarioCollection } from '@vitral/fixtures';

interface FixtureText {
  es: string;
  en: string;
}

interface VitralScenario<TData> {
  id: string; // kebab-case estable
  title: FixtureText;
  description: FixtureText;
  data: TData;
}

type VitralScenarioCollection<TData> = readonly VitralScenario<TData>[];
```

Los ids estándar son `basic`, `empty`, `loading`, `error` y `many-items` según aplique al estado del pattern. Títulos y descripciones son siempre bilingües `es`/`en` y no vacíos. Las colecciones se enumeran para construir selectores.

### Determinismo, inmutabilidad y datos sintéticos

- `createDemoItems({ seed, count })` y `createMultiSelectItems({ seed, count })` son factories deterministas con PRNG interno sembrado (mulberry32) sobre un catálogo portuario sintético compartido: la misma semilla y cantidad producen los mismos datos e ids únicos, otra semilla cambia el contenido manteniendo la estructura. Devuelven arreglos nuevos y mutables.
- `demoScenarios` expone `basic` (6 ítems), `empty` (0), `loading` (0), `error` (0) y `many-items` (50) con payload `{ state, items }`; `multiSelectScenarios` expone `basic` (6), `empty` (0), `many-items` (50) y `preselected` (6 con los dos primeros ids seleccionados) con payload `{ items, selectedValues }`. Ambas colecciones están congeladas en profundidad para que mutaciones accidentales no contaminen lecturas posteriores.
- Sin clientes de API, capas de datos remotas, librerías externas de datos, red, aleatoriedad no sembrada ni fecha actual. Los datos son sintéticos e ilustrativos (catálogo portuario de ejemplo, categorías y estados), sin PII ni nombres de clientes reales.

### Cómo agregar escenarios de un pattern nuevo

1. Crear `libs/fixtures/src/lib/scenarios/<pattern>-scenarios.ts` con el tipo de payload del pattern.
2. Exportar una colección `VitralScenarioCollection<TuPayload>` con los ids estándar que apliquen, títulos/descripciones `es`/`en` y datos generados por una factory determinista con semilla fija.
3. Congelar la colección con `deepFreeze` y exportarla junto con sus tipos desde `libs/fixtures/src/public-api.ts`.
4. Reutilizar tipos del pattern solo con `import type` desde `@vitral/patterns` y agregar specs de enumeración, textos bilingües, determinismo, cantidades y aislamiento.

## Internacionalización (i18n)

La librería expone un core liviano en `@vitral/patterns/i18n`, sin dependencias de runtime aparte de Angular, y un puente opcional en `@vitral/patterns/ngx-translate`. La documentación detallada está en `projects/patterns/README.md`.

### Provider, servicio y claves namespaced

```ts
import { provideVitralI18n } from '@vitral/patterns/i18n';

export const appConfig = {
  providers: [
    provideVitralI18n({
      defaultLocale: 'es', // por defecto 'es'
      fallbackLocale: 'en', // por defecto 'en'
    }),
  ],
};
```

`VitralI18nService` expone `locale` como señal reactiva, `t(key, params?)` y `setLocale(locale)`. Las claves siguen el formato `vitral.<namespace>.<clave>` (`common` o el namespace de cada pattern); los diccionarios iniciales `es`/`en` incluyen `vitral.common.loading`, `vitral.common.clear`, `vitral.common.close`, `vitral.common.search` y `vitral.common.noResults`. Si una clave falta en el locale activo se usa el `fallbackLocale`; si tampoco existe, `t()` devuelve la clave sin lanzar error.

```ts
import { Component, inject } from '@angular/core';
import { VitralI18nService } from '@vitral/patterns/i18n';

@Component({
  selector: 'vitral-example',
  template: `
    <span>{{ i18n.t('vitral.common.search') }}</span>
    <button type="button" (click)="i18n.setLocale(i18n.locale() === 'es' ? 'en' : 'es')">ES/EN</button>
  `,
})
export class ExampleComponent {
  readonly i18n = inject(VitralI18nService);
}
```

### Interpolación, overrides y testing

`t()` reemplaza marcadores `{{param}}` y conserva los que no reciben valor. Las sobrescrituras se pasan por locale, se combinan con merge sobre los defaults sin mutar los diccionarios base y se aíslan por inyector.

```ts
import { provideVitralI18n } from '@vitral/patterns/i18n';

const providers = provideVitralI18n({
  overrides: {
    es: {
      'vitral.common.close': 'Cerrar ventana',
      'vitral.common.itemsSelected': '{{count}} elementos seleccionados',
    },
  },
});

// i18n.t('vitral.common.close') => 'Cerrar ventana'
// i18n.t('vitral.common.itemsSelected', { count: 3 }) => '3 elementos seleccionados'
```

Para tests, `provideVitralI18nTesting` fija el locale y las sobrescrituras sin el bootstrap de la aplicación:

```ts
import { TestBed } from '@angular/core/testing';
import { VitralI18nService, provideVitralI18nTesting } from '@vitral/patterns/i18n';

TestBed.configureTestingModule({
  providers: provideVitralI18nTesting({
    locale: 'en',
    overrides: { en: { 'vitral.common.search': 'Find' } },
  }),
});

const i18n = TestBed.inject(VitralI18nService);
// i18n.t('vitral.common.search') => 'Find'
```

### Puente opcional con ngx-translate

Si una aplicación ya usa ngx-translate, instala `@ngx-translate/core` (`>=16 <18`, peer opcional) y usa `provideVitralI18nWithNgxTranslate` junto a su `provideTranslateService`. La librería no configura loaders, `HttpClient` ni el idioma inicial de la app.

```ts
import { provideTranslateService } from '@ngx-translate/core';
import { provideVitralI18nWithNgxTranslate } from '@vitral/patterns/ngx-translate';

export const appConfig = {
  providers: [
    provideTranslateService(),
    provideVitralI18nWithNgxTranslate({
      fallbackLocale: 'en',
      overrides: {
        es: { 'vitral.common.close': 'Cerrar ventana' },
      },
    }),
  ],
};
```

El puente registra los diccionarios `es`/`en` (defaults + overrides) en `TranslateService`, lee el idioma activo al iniciar, suscribe a `onLangChange` y actualiza el locale de Vitral; si el idioma activo no es `es`/`en`, usa el `fallbackLocale`. Un `setLocale()` de Vitral se delega en `translate.use(locale)` y el cambio vuelve por `onLangChange`, manteniendo una sola fuente de verdad. Las claves `vitral.*` en ngx-translate son propiedad de Vitral: los textos se personalizan con las sobrescrituras.

El core no importa `@ngx-translate/core`; solo el entry point `@vitral/patterns/ngx-translate` puede hacerlo. El chequeo `node --test scripts/check-i18n-import-boundaries.test.js` (incluido en `yarn test`) falla si aparece un import de `@ngx-translate/core` fuera del puente o de `@ngx-translate/http-loader` en la librería.

## Marca, paquete y licencia

- **Marca:** Vitral.
- **Paquete:** `@vitral/patterns`. La disponibilidad del scope `@vitral` en npm se confirma antes del primer publish; si no estuviera disponible, el fallback sin scope es `vitral-ng` o `vitral-ui`. El release con Changesets, CI y publicación manual protegida se describe en [`RELEASING.md`](RELEASING.md); no se publicó nada todavía ni existen credenciales en el repositorio.
- **Licencia:** MIT provisional. La licencia definitiva y el permiso legal se confirman antes de publicar el paquete. Las licencias y atribuciones de Spartan, ng-icons/Lucide, CDK y helpers de clases están registradas en `THIRD_PARTY_NOTICES.md`.
- **Storybook:** usa `@storybook/angular` 10, compatible con Angular 20.
- **Estilos:** `showcase` y Storybook usan Tailwind 3.4 con el preset y tokens compartidos de la librería; los consumidores de `@vitral/patterns` importan el CSS precompilado `@vitral/patterns/styles.css` sin preflight y sin Tailwind de runtime.

## OpenSpec

El contexto del proyecto vive en `openspec/config.yaml` y los artefactos se escriben en español. El change `bootstrap-patterns-workspace` está archivado en `openspec/changes/archive/2026-12-27-bootstrap-patterns-workspace/` y su contrato quedó consolidado en `openspec/specs/platform/workspace/spec.md`.

```bash
openspec validate --specs
```

Los próximos changes se crean en `openspec/changes/` y, al completarse, se archivan actualizando las specs principales.

Este repositorio no contiene nombres de clientes, secretos ni rutas internas de producción.
