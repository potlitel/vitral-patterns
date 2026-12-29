# Tasks

## 1. Changesets, workspace y metadatos del paquete

- [x] 1.1 Agregar `"workspaces": ["projects/patterns"]` al `package.json` raíz (que sigue `private: true`) e instalar/actualizar el lockfile con Yarn 4; verificar con `yarn install` que no se rompen builds y que `yarn workspaces list` muestra solo `@vitral/patterns` además de la raíz.
- [x] 1.2 Instalar `@changesets/cli` como devDependency y crear `.changeset/config.json` con `baseBranch: "main"`, `access: "public"`, changelog por defecto, `commit: false`, `fixed`/`linked` vacíos y `privatePackages` deshabilitado; verificar con `yarn changeset status` que discovera únicamente `@vitral/patterns` y no incluye fixtures/showcase.
- [x] 1.3 Actualizar `projects/patterns/package.json` con `license: "MIT"`, descripción definitiva y `publishConfig.access: "public"`; ajustar `projects/patterns/ng-package.json` (assets) para copiar `LICENSE` y `THIRD_PARTY_NOTICES.md` al dist y verificar con `yarn build:patterns` que `dist/patterns/package.json` conserva la versión de la fuente y contiene licencia/assets esperados.
- [x] 1.4 Agregar los scripts raíz `changeset`, `release:version`, `release:verify`, `release:pack`, `release:check` y `release:publish`; verificar que cada uno existe en `package.json` y que `yarn release:version` puede aplicarse sobre un changeset de prueba (en rama/local) sin tocar fixtures ni showcase.

## 2. Verificación y empaquetado del paquete

- [x] 2.1 Implementar `scripts/verify-package.mjs` (Node ESM sin dependencias extra, con directorio opcional por argumento) validando nombre/versión contra la fuente, license, peers de Angular/UI, `@ngx-translate/core` opcional, ausencia de devDependencies/`@vitral/fixtures`, archivos requeridos (`README.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `styles.css`, `.d.ts`, FESM2022) y exports `.`, `./package.json`, `./i18n`, `./ngx-translate`, `./foundation`, `./styles.css`; verificar con un build completo que `yarn release:verify` devuelve 0 y con copias temporales sin `styles.css`, sin un export o sin un archivo requerido, o con fixtures/devDeps en el manifiesto, que devuelve código distinto de cero.
- [x] 2.2 Ampliar la verificación para inspeccionar el tarball real con `npm pack --dry-run --json` (archivos requeridos presentes y ausencia de stories, specs, fuentes `.ts` no `.d.ts`, fixtures, showcase, `.storybook`, `node_modules`, lockfiles, configuración de workspace y archivos internos); verificar casos válidos e inválidos con copias temporales y confirmar que un `.npmignore` defectuoso se detecta.
- [x] 2.3 Implementar `scripts/pack-package.mjs` que limpie `dist/release`, ejecute `npm pack ./dist/patterns --pack-destination dist/release`, genere el `.sha256` y muestre el archivo resultante; verificar con `yarn release:pack` que el `.tgz` y el checksum existen, que el checksum valida (`sha256sum -c`) y que no hubo contacto con npm registry.
- [x] 2.4 Implementar `scripts/publish-package.mjs` con guarda que exige `VITRAL_RELEASE_APPROVED=true`, token npm no vacío y paquete verificado antes de publicar `dist/patterns` con `npm publish --access public --ignore-scripts`; tras el publish exitoso debe crear el tag anotado `@vitral/patterns@<versión>` y propagar errores sin recrear tags existentes; verificar con casos negativos (sin flag, sin token, sin dist válido) que termina con código distinto de cero y mensaje claro sin contactar al registro, revisar que el token nunca se imprime y validar el camino exitoso con dobles locales de `npm` y `git` sin tocar el registro real.

## 3. Workflows de CI y versiones

- [x] 3.1 Crear `.github/workflows/ci.yml` en `pull_request` y `push` a `main` con `permissions: contents: read`, concurrencia, Node 22/Corepack, `yarn install --immutable`, navegador para Karma y Playwright, `yarn lint`, `yarn test`, `yarn build`, `yarn test:storybook`, `yarn release:verify`, `yarn release:pack` y upload de artifacts (`dist/release/*`, `dist/showcase`, `storybook-static`); verificar sintaxis YAML, que no hay pasos ni secretos de publish y que cada script llamado existe.
- [x] 3.2 Crear `.github/workflows/version.yml` en `push` a `main` con permisos `contents: write` y `pull-requests: write`, checkout/instalación y `changesets/action@v2` solo con `version-script: yarn release:version` (sin `publish-script` ni token npm); verificar sintaxis YAML y revisar que no existe ningún comando de publicación.
- [x] 3.3 Crear `.github/workflows/release.yml` solo con `workflow_dispatch`, input `mode` (`verify` por defecto y `publish`): job `verify` ejecuta gates, verificación, pack y sube artifacts sin secretos; job `publish` depende de `verify`, exige `mode == publish`, rama `main`, `vars.VITRAL_NPM_PUBLISH_ENABLED == 'true'`, `environment: npm-release`, configura `setup-node` con `registry-url` para el `.npmrc` de npm, descarga el artifact de `dist/patterns`, configura identidad git, ejecuta `node scripts/publish-package.mjs` con `VITRAL_RELEASE_APPROVED=true` y `NODE_AUTH_TOKEN` desde el secret del environment y empuja el tag anotado a `origin`; verificar sintaxis YAML, que el modo por defecto no alcanza el job de publish, que no usa Yarn ni `changeset publish` para publicar y que no hay triggers automáticos de publicación.

## 4. Documentación de release

- [x] 4.1 Crear `RELEASING.md` con estado de publicación deshabilitada, gates pendientes (scope `@vitral`, licencia definitiva, permiso legal, revisión de avisos de terceros), flujo de changesets y PR de versiones, comandos de verificación/empaquetado, configuración del environment `npm-release`/variable/secret, pasos de publicación manual con aprobación, verificación post-publicación y estrategia de rollback/deprecación; verificar que los comandos documentados existen en `package.json`.
- [x] 4.2 Actualizar el README raíz para enlazar `RELEASING.md`, describir el pipeline de CI/release y aclarar que no se publicó nada ni existen credenciales; verificar con búsqueda que no queden instrucciones de publicación manual directa contradictorias y que no hay tokens/secretos en el repo.

## 5. Verificación integral

- [x] 5.1 Ejecutar en limpio `yarn install --immutable`, `yarn lint`, `yarn test`, `yarn build`, `yarn test:storybook`, `yarn release:verify`, `yarn release:pack` y `yarn release:check`; verificar que todos terminan con código 0, que los artifacts esperados existen y que el checksum del tarball valida.
- [x] 5.2 Probar la guarda de publicación con variables ausentes y confirmar que falla antes de cualquier operación de red; revisar que no se ejecutó ningún `npm publish`/`changeset publish` ni se creó ningún tag o release real, y que `.changeset/`, `.github/workflows/` y `scripts/` no contienen secretos.
- [x] 5.3 Revisar el contenido del tarball generado (`tar -tzf dist/release/*.tgz`) y confirmar que incluye los entry points, estilos, declaraciones, licencia y avisos, y que excluye fixtures, stories, specs, showcase y configuración interna.
- [x] 5.4 Ejecutar `openspec validate add-release-pipeline --strict` y revisar `git status`; verificar que no hay errores ni cambios fuera de los archivos previstos y que el estado de publicación sigue deshabilitado.

## 6. Corrección posterior a la revisión

- [x] 6.1 Reemplazar `changeset publish` por `npm publish ./dist/patterns --access public --ignore-scripts` en `scripts/publish-package.mjs`, manteniendo la guarda de aprobación/token/verificación, creando el tag anotado `@vitral/patterns@<versión>` solo tras un publish exitoso y sin usar autenticación de Yarn.
- [x] 6.2 Cambiar `publishConfig.directory` por `publishConfig.access: "public"` en `projects/patterns/package.json`; actualizar `.yarnrc.yml`, `.github/workflows/release.yml` (npm auth vía `setup-node`, ejecución del script sin Yarn y push del tag) y la documentación `RELEASING.md`, README raíz y README del paquete.
- [x] 6.3 Actualizar la spec delta y diseño/propuesta/tareas para reflejar la publicación directa con npm y el tag; validar `openspec validate add-release-pipeline --strict`, probar camino exitoso con dobles de `npm`/`git` y casos negativos de la guarda, y confirmar que no se contactó al registro ni se creó un tag real.

## Workflow follow-up

- Archivar el change al aprobar la revisión y verificar que se consolide `openspec/specs/platform/release/spec.md`.
- Los Meta quedan completos; el siguiente trabajo es clasificar y extraer el primer pattern (`multi-select`) con su propio change OpenSpec.
