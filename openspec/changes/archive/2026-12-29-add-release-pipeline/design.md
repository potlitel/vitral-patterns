# Design

## Context

Ver `proposal.md` para la motivación. Al finalizar los cinco changes Meta previos, el workspace tiene `@vitral/patterns` con entry points `i18n`, `foundation` y `ngx-translate`, CSS precompilado, showcase, Storybook con test-runner y fixtures privados. El repo aún no tiene `workspaces` en `package.json`, no usa Changesets, no tiene `.github/workflows`, y `dist/patterns` actualmente no incluye LICENSE ni THIRD_PARTY_NOTICES. La publicación npm es deseable pero está bloqueada por tres definiciones externas: disponibilidad del scope `@vitral`, licencia definitiva (MIT provisional) y permiso legal para publicar código derivado del backoffice.

Restricciones: no se publica nada en este change; el backoffice es solo lectura; los workflows no pueden contener secretos; el equipo es pequeño y usa Yarn 4 con `nodeLinker: node-modules`, Node 20.19+ y Angular 20.

## Goals / Non-Goals

**Goals:**

- Versionar `@vitral/patterns` de forma reproducible con Changesets y changelog.
- Verificar mecánicamente que el tarball publicable contiene exactamente lo necesario y nada interno.
- Tener CI que ejecute toda la calidad del workspace sin credenciales y produzca artifacts inspeccionables.
- Dejar un camino de publicación manual, deliberado y con varias barreras, listo para habilitarse solo cuando se aprueben los gates legales.
- Documentar el proceso y el rollback sin ambigüedades.

**Non-Goals:**

- No ejecutar `npm publish` ni `changeset publish` real, ni crear tokens, environments o variables en GitHub.
- No resolver el scope `@vitral` ni la licencia definitiva; el fallback de nombre queda para un change de renombre si hiciera falta.
- No configurar trusted publishing/OIDC, firma/provenance ni staged publishing en v1.
- No desplegar showcase ni Storybook a hosting.
- No agregar versionado a `@vitral/fixtures`, showcase ni al paquete raíz.

## Decisions

### 1. Changesets con workspace mínimo de Yarn y publicación con npm desde `dist/patterns`

Changesets descubre paquetes mediante el workspace del gestor (`workspaces` en `package.json`). Como `@vitral/patterns` vive en `projects/patterns` y el paquete raíz es privado, se agrega en la raíz:

```json
{
  "private": true,
  "workspaces": ["projects/patterns"]
}
```

Solo `projects/patterns` entra al workspace de release. `libs/fixtures` queda fuera y marcado privado por su propio change; `projects/showcase` no tiene `package.json` y queda fuera. El paquete raíz sigue privado y Changesets no lo versiona.

En `projects/patterns/package.json` se declara `publishConfig.access: "public"`, `license: "MIT"` (provisional) y metadatos de descripción. Changesets se usa solo para versionar y generar el changelog; no se usa `changeset publish` porque Changesets 3.2 no soporta `publishConfig.directory` con Yarn 4 y Yarn 4 no lee el `.npmrc` que genera `actions/setup-node`. La publicación se hace con `npm publish ./dist/patterns --access public --ignore-scripts` desde un script propio, de modo que el tarball sale de `dist/patterns` con FESM2022, `.d.ts`, CSS y assets, y no del código fuente. El build de `ng-packagr` lee la versión ya actualizada por `changeset version` y la escribe en `dist/patterns/package.json`; la verificación compara ambas versiones.

`.changeset/config.json` usa `baseBranch: "main"`, `access: "public"`, `changelog: "@changesets/cli/changelog"`, `commit: false`, `fixed: []`, `linked: []` y `privatePackages: { version: false, tag: false }`. Los cambios que no requieren release usan `yarn changeset --empty`.

Alternativa descartada: un script propio de bump/CHANGELOG. Changesets sigue resolviendo PR de versiones y changelog; se descartó usar su comando publish solo por la incompatibilidad comprobada con Yarn y `publishConfig.directory`. La integración se validó con `yarn changeset status`, `yarn release:verify` y `yarn release:pack`; la publicación directa con npm se verificó con dobles locales de `npm` y `git` sin tocar el registro.

### 2. Verificación del paquete con script Node sin dependencias extra

Se crea `scripts/verify-package.mjs` (Node ESM, solo `node:fs`, `node:path`, `node:child_process`) que acepta opcionalmente un directorio de paquete (por defecto `dist/patterns`) para poder probar casos inválidos sin tocar el build real. Verifica:

- **Manifiesto:** `name` `@vitral/patterns`, `version` semver igual a `projects/patterns/package.json`, `private` ausente/false, `license` presente, `sideEffects`, peers de Angular 20 y peers de UI de foundation; `@ngx-translate/core` como peer opcional; ausencia de `devDependencies`, `@vitral/fixtures` o cualquier dependencia/peer interno.
- **Archivos requeridos:** `README.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `styles.css`, `.d.ts` principales y por entry point, bundles FESM2022.
- **Exports:** `.`, `./package.json`, `./i18n`, `./ngx-translate`, `./foundation` y `./styles.css`; cada target debe existir dentro del paquete y no escapar del directorio.
- **Tarball real:** ejecuta `npm pack --dry-run --json <dir>` y parsea la lista de archivos; exige los requeridos en el tarball y rechaza `*.stories.ts`, `*.spec.ts`, fuentes `.ts` que no sean `.d.ts`, fixtures, `showcase`, `.storybook`, `node_modules`, lockfiles, `projects/` y archivos de configuración del workspace. Así se detectan errores de `.npmignore`/`files` que un chequeo de directorio no vería.

Si hay errores, imprime la lista y devuelve código 1; si todo está bien, imprime un resumen y devuelve 0. `ng-package.json` de `patterns` se ajusta para copiar `LICENSE` (raíz) y `THIRD_PARTY_NOTICES.md` al dist; el `styles.css` ya lo genera `add-foundation-layer`.

`scripts/pack-package.mjs` crea `dist/release/` (limpiando solo esa carpeta), ejecuta `npm pack ./dist/patterns --pack-destination dist/release`, calcula SHA-256 del `.tgz` y lo escribe en `<archivo>.sha256`. No llama a ningún registro; `npm pack` es local. Los scripts raíz quedan:

- `yarn changeset` / `yarn release:version` (`changeset version`);
- `yarn release:verify` (`node scripts/verify-package.mjs`);
- `yarn release:pack` (`node scripts/pack-package.mjs`);
- `yarn release:check` (`yarn lint && yarn test && yarn build && yarn test:storybook && yarn release:verify && yarn release:pack`);
- `yarn release:publish` (`node scripts/publish-package.mjs`, con guarda).

### 3. Guarda de publicación y workflow manual

`scripts/publish-package.mjs` ejecuta, en orden:

1. rechaza si `VITRAL_RELEASE_APPROVED !== 'true'` o si no hay `NPM_TOKEN`/`NODE_AUTH_TOKEN` no vacío;
2. ejecuta la verificación del paquete (`verifyPackage`) y aborta si falla;
3. ejecuta `npm publish ./dist/patterns --access public --ignore-scripts` con salida heredada y propaga el código de salida; solo si termina bien crea el tag anotado `@vitral/patterns@<versión>` en el commit actual, falla con aviso explícito si el tag no se puede crear después de publicar, y no recrea un tag local existente.

La guarda no reemplaza la aprobación legal (no puede comprobar el scope ni la licencia), pero evita disparos accidentales o incompletos. `NPM_TOKEN` nunca se imprime ni se guarda en el repo. En CI, `actions/setup-node` con `registry-url` escribe el `.npmrc` que npm lee con `NODE_AUTH_TOKEN`; la publicación no depende de la autenticación de Yarn.

`.github/workflows/release.yml` se dispara solo con `workflow_dispatch`:

- input `mode` con opciones `verify` (por defecto) y `publish`. El job `verify` corre siempre: checkout, Node 22/Corepack, instalación inmutable, navegador para Karma/Playwright, lint, tests, build, `test:storybook`, `release:verify`, `release:pack` y sube artifacts `vitral-patterns-dist` (`dist/patterns`), tarball+checksum (`dist/release`), `dist/showcase` y `storybook-static`. No usa secretos npm.
- job `publish`: depende de `verify` y solo corre si `inputs.mode == 'publish'`, la rama es `main`, la variable de repositorio `VITRAL_NPM_PUBLISH_ENABLED == 'true'` y la verificación fue exitosa. Tiene `environment: npm-release` (con required reviewers configurados en GitHub) y `permissions: { contents: write }` para tags. Descarga el artifact `vitral-patterns-dist` en `dist/patterns`, hace checkout con historial (`fetch-depth: 0`), configura identidad git para tags y ejecuta `node scripts/publish-package.mjs` con `VITRAL_RELEASE_APPROVED: 'true'` y `NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}` encapsulado en el environment; no instala dependencias ni usa Corepack/Yarn. Después del publish, un paso empuja a `origin` el tag anotado `@vitral/patterns@<versión>`. El environment y la variable no se crean en este change; por defecto el job no corre.

El doble control (input explícito + variable de repo + environment con aprobación humana + guarda en script) hace que un merge normal o un push nunca publiquen. La documentación explica que primero se debe confirmar el scope/licencia/legal y luego configurar environment, variable y secreto.

Alternativa descartada: usar `changesets/action` con `publish-script` en push a `main`. Publicaría automáticamente al fusionar el PR de versiones, algo inaceptable mientras el permiso legal está pendiente y con más riesgo de release accidental.

### 4. Workflow de versiones sin publish

`.github/workflows/version.yml` corre en `push` a `main` con `permissions: { contents: write, pull-requests: write }` (mínimos para crear/actualizar el PR). Instala con Corepack/Yarn, ejecuta `changesets/action@v2` únicamente con `version-script: yarn release:version`, `commit-message` y `pr-title`, sin `publish-script`, sin `NPM_TOKEN` y sin ningún paso `changeset publish`/`npm publish`. Si hay changesets pendientes, la acción abre/actualiza el PR de versiones; si no, no hace nada. El PR resultante lo revisa una persona y se fusiona; recién entonces el workflow manual de release puede empaquetar esa versión.

### 5. CI de calidad sin secretos

`.github/workflows/ci.yml` corre en `pull_request` y `push` a `main` con `permissions: { contents: read }`, `concurrency` para cancelar corridas viejas del mismo ref y `timeout-minutes` acotado. Pasos:

1. checkout, Node 22 con Corepack habilitado (Yarn desde `packageManager`), cache de Yarn y `yarn install --immutable`;
2. instalación de Chromium para Karma y Playwright (`npx playwright install --with-deps chromium` o Chrome del runner más Chromium de Playwright; se validará que ambos runners encuentren navegador);
3. `yarn lint`, `yarn test`, `yarn build`, `yarn test:storybook` (incluye build de Storybook), `yarn release:verify`, `yarn release:pack`;
4. publicación de artifacts con `actions/upload-artifact`: `dist/release/*.tgz` + `.sha256`, `dist/showcase` y `storybook-static` (retención corta).

No se pasan secretos npm, no hay `npm publish` ni `changeset publish`, y `GITHUB_TOKEN` tiene solo lectura. El job es una sola secuencia para no repetir builds/instalaciones en un repo chico; si el tiempo crece se podrán separar jobs en otro change.

### 6. Documentación y gates legales

`RELEASING.md` contiene:

- estado actual: publicación deshabilitada; condiciones pendientes (scope `@vitral`, licencia definitiva, permiso legal, revisión de `THIRD_PARTY_NOTICES.md`);
- flujo: crear changeset (`yarn changeset` o `yarn changeset --empty`), PR con CI verde, merge, PR de versiones automático, revisión/fusión;
- verificación local: `yarn release:check`, `yarn release:pack`, inspección del tarball y checksum;
- habilitación manual de publicación: crear environment `npm-release` con required reviewers, configurar `NPM_TOKEN` como secret del environment, definir variable `VITRAL_NPM_PUBLISH_ENABLED=true`, disparar `release.yml` con `mode=publish` en `main`, aprobar el environment;
- post-publicación: verificar versión en npm, instalar en un proyecto Angular de prueba, revisar tags/release notes;
- rollback: no asumir unpublish; deprecar versión defectuosa y publicar patch/minor corregido, documentar en CHANGELOG; usar `npm deprecate` si corresponde;
- si el scope `@vitral` no está disponible, renombrar el paquete en un change dedicado y actualizar workflows/docs antes de publicar.

El README enlaza `RELEASING.md` y actualiza la sección de publicación existente (hoy manual) para referir al pipeline y aclarar que no se publicó nada todavía.

## Risks / Trade-offs

- [Agregar `workspaces` cambia la resolución de Yarn] → Solo se incluye `projects/patterns`; el lockfile se actualiza y CI usa `--immutable`; `ng build` sigue usando aliases de TypeScript. Se verifica `yarn install` y todos los builds/tests.
- [Incompatibilidad de `changeset publish` con Yarn 4 y `publishConfig.directory`] → Se comprobó en Changesets 3.2 que el tool Yarn rechaza `publishConfig.directory` y que Yarn 4 no lee el `.npmrc` de `setup-node`; se reemplazó por `npm publish` directo sobre `dist/patterns` con autenticación `NODE_AUTH_TOKEN` y tag anotado propio, manteniendo Changesets solo para versionado y changelog.
- [Workflows no ejecutables localmente] → Se validan sintaxis YAML y lógica de condiciones; los scripts Node se prueban localmente con casos válidos e inválidos. La primera ejecución real de CI ocurrirá cuando el repo tenga remoto en GitHub, antes de habilitar publish.
- [Publicación accidental] → Sin trigger automático, con environment protegido, variable de repo en false, input explícito, guarda en script y ausencia de secretos en el repo; se documenta el proceso de habilitación.
- [Paquete publicado incompleto o con archivos internos] → `release:verify` revisa manifiesto, exports, archivos y tarball real; CI falla antes de permitir release.
- [Gates legales no verificables por código] → `RELEASING.md` los hace checklist obligatoria y el publish queda deshabilitado hasta aprobación humana; no se automatiza una decisión legal.
- [Tokens npm en GitHub] → Se guardan solo como secret de environment con revisores; el script no los imprime. Una evolución futura puede migrar a trusted publishing y eliminar el token.
- [Licencia/avisos desactualizados] → La verificación exige `LICENSE` y `THIRD_PARTY_NOTICES.md`; el checklist de release incluye su revisión.

## Migration Plan

No hay consumidores publicados ni releases previos. Se agrega `workspaces` y Changesets, scripts de verificación/pack/guarda, workflows y documentación; la publicación permanece deshabilitada. Rollback: quitar workflows y scripts, retirar `workspaces`/`.changeset` y restaurar scripts/README; no afecta a la librería ni a las apps internas.

## Open Questions

- Scope `@vitral`, licencia definitiva y permiso legal: siguen pendientes y bloquean el primer publish real, no la implementación del pipeline.
- Token npm vs trusted publishing/OIDC y firma de procedencia: se decide antes de habilitar publicación; el diseño actual usa token en environment protegido por ser el mecanismo más simple de configurar en GitHub.
- Hospedaje de showcase/Storybook: fuera de alcance; se agregará un workflow de deploy en un change posterior si se decide destino.
