# Release de `@vitral/patterns`

Guía operativa del versionado, verificación, empaquetado y publicación de la librería `@vitral/patterns`. La publicación en npm está **deshabilitada por defecto** y requiere aprobaciones explícitas.

## Estado actual

- **No se publicó nada en npm todavía** y el repositorio no contiene tokens ni credenciales.
- El único paquete versionable y publicable es `@vitral/patterns` (`projects/patterns`). `@vitral/fixtures` y `showcase` quedan fuera del workspace de release y no se publican.
- La publicación se ejecuta con `npm publish` sobre `dist/patterns` desde `scripts/publish-package.mjs`; el código fuente y los archivos internos no viajan al registro.
- No se usa `changeset publish` con Yarn: Changesets 3.2 no soporta `publishConfig.directory` con Yarn 4 y Yarn 4 no lee el `.npmrc` que genera `actions/setup-node`. Changesets queda solo para versionar y generar el changelog; la autenticación npm la aporta `actions/setup-node` mediante `NODE_AUTH_TOKEN`.
- `yarn release:check`, `yarn release:verify` y `yarn release:pack` son operaciones locales y **no publican**.
- El workflow manual `Release` corre en modo `verify` por defecto y solo alcanza el job de publicación con `mode=publish`, rama `main`, variable `VITRAL_NPM_PUBLISH_ENABLED=true` y aprobación del environment `npm-release`.
- El environment `npm-release`, la variable y el secret de npm **no se crean desde el repositorio**; se configuran en GitHub recién cuando se aprueben los gates.

## Gates obligatorios antes del primer publish

No habilitar la publicación hasta completar y revisar este checklist:

- [ ] **Scope `@vitral`:** confirmar que el scope está disponible en npm. Si no lo está, usar el fallback `vitral-ng` o `vitral-ui` mediante un change dedicado que actualice `package.json`, workflows, documentación y verificación antes de publicar.
- [ ] **Licencia definitiva:** la licencia MIT es provisional; contar con la licencia definitiva aprobada y actualizar `projects/patterns/package.json`, `LICENSE` y la documentación si cambia.
- [ ] **Permiso legal:** confirmar el permiso para publicar código derivado del backoffice.
- [ ] **Avisos de terceros:** revisar y actualizar `THIRD_PARTY_NOTICES.md` con las licencias y atribuciones vigentes.
- [ ] **CI verde:** el workflow de CI debe pasar en `main` y en el PR de versiones.
- [ ] **PR de versiones fusionado:** revisar y fusionar el pull request de versiones; la versión de `projects/patterns/package.json` y `CHANGELOG.md` deben estar actualizados.
- [ ] **Environment protegido:** crear `npm-release` en GitHub con required reviewers (y restricción de rama a `main` si está disponible).
- [ ] **Variable de repositorio:** definir `VITRAL_NPM_PUBLISH_ENABLED=true` solo al habilitar la publicación.
- [ ] **Secret de environment:** cargar `NPM_TOKEN` como secret de `npm-release`, con permiso de publicación para `@vitral/patterns`; nunca en el repositorio ni en variables de workflow.
- [ ] **Verificación posterior:** ejecutar la verificación post-publicación descrita más abajo.

También requiere que GitHub Actions tenga habilitada la opción de crear y aprobar pull requests, necesaria para el PR de versiones.

## Flujo de versionado con Changesets

1. Crear un changeset en el PR que introduce el cambio:
   - con cambios publicables: `yarn changeset` (seleccionar `@vitral/patterns` y el tipo de bump);
   - para cambios que no requieren release: `yarn changeset --empty`.
2. Abrir el PR y confirmar que CI pase (lint, tests, build, Storybook, verificación y empaquetado).
3. Fusionar el PR en `main`. El workflow `Version` (`.github/workflows/version.yml`) ejecuta `changesets/action@v2` solo con `version-script: yarn release:version`: no publica, no recibe token npm y únicamente abre o actualiza el pull request de versiones.
4. Revisar el PR de versiones (versión y `CHANGELOG.md` de `projects/patterns`), comprobar CI verde y fusionarlo. Si no hay changesets pendientes, el workflow no crea un PR.
5. Opcionalmente, generar el build local con `yarn build:patterns`; `dist/patterns/package.json` debe conservar la versión de `projects/patterns/package.json`.

`yarn release:version` aplica los changesets sobre `projects/patterns` y no modifica `@vitral/fixtures` ni `showcase`.

## Verificación y empaquetado locales

```bash
yarn install --immutable
yarn lint
yarn test
yarn build
yarn test:storybook
yarn release:verify
yarn release:pack
```

`yarn release:verify` valida `dist/patterns`:

- manifiesto: nombre `@vitral/patterns`, versión igual a `projects/patterns/package.json`, `license`, `sideEffects: false`, peers de Angular 20 y de UI de foundation, `@ngx-translate/core` como peer opcional y ausencia de `devDependencies`, `@vitral/fixtures` o paquetes internos;
- archivos requeridos: `README.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `styles.css`, `.d.ts` y bundles FESM2022;
- exports `.`, `./package.json`, `./i18n`, `./ngx-translate`, `./foundation` y `./styles.css`, con destinos existentes dentro del paquete;
- tarball real con `npm pack --dry-run --json`: exige los archivos requeridos y rechaza stories, specs, fuentes `.ts` no `.d.ts`, fixtures, showcase, `.storybook`, `node_modules`, lockfiles y configuración interna.

`yarn release:pack` limpia `dist/release`, ejecuta `npm pack ./dist/patterns --pack-destination dist/release` y genera el `.tgz` junto a su checksum `.sha256`, sin contactar a npm registry. Para inspeccionar el artefacto:

```bash
tar -tzf dist/release/*.tgz
cd dist/release && sha256sum -c *.sha256
```

`yarn release:check` encadena `yarn lint`, `yarn test`, `yarn build`, `yarn test:storybook`, `yarn release:verify` y `yarn release:pack`; se puede ejecutar en local sin publicar.

La guarda de publicación también puede verificarse en negativo: `yarn release:publish` falla antes de cualquier operación de red si falta `VITRAL_RELEASE_APPROVED=true`, si no hay token en `NODE_AUTH_TOKEN`/`NPM_TOKEN` o si la verificación previa del paquete falla. El token nunca se imprime ni se pasa como argumento de línea de comandos.

Si la verificación es correcta, el script ejecuta `npm publish ./dist/patterns --access public --ignore-scripts` y, solo si el publish termina bien, crea el tag anotado `@vitral/patterns@<versión>` en el commit actual. Si el tag ya existe localmente no lo recrea; si su creación falla después de publicar, el script termina con error indicando que no se reintente `npm publish` para esa versión. La autenticación efectiva contra npm la resuelve npm a partir de `.npmrc`: en CI `actions/setup-node` escribe ese archivo con `NODE_AUTH_TOKEN`; en local hay que tener `npm login` o un `.npmrc` configurado, además del token exportado que exige la guarda.

## Integración continua y workflows

- **CI (`.github/workflows/ci.yml`):** se ejecuta en `pull_request` y `push` a `main` con `permissions: contents: read`, concurrencia y lockfile congelado. Usa Node 22 con Corepack, instala Chromium para Karma y Playwright, ejecuta `yarn lint`, `yarn test`, `yarn build`, `yarn test:storybook`, `yarn release:verify` y `yarn release:pack`, y publica artifacts del tarball con checksum, `dist/showcase` y `storybook-static`. No usa secretos npm ni publica.
- **Versiones (`.github/workflows/version.yml`):** corre en `push` a `main`, con permisos `contents: write` y `pull-requests: write`, e invoca `changesets/action@v2` solo con `version-script: yarn release:version`; no tiene `publish-script` ni `changeset publish` ni token npm.
- **Release (`.github/workflows/release.yml`):** solo se dispara con `workflow_dispatch` y el input `mode` (`verify` por defecto o `publish`). El job `verify` corre siempre sin secretos, ejecuta los gates y sube `vitral-patterns-dist` (`dist/patterns`), tarball y checksum, `dist/showcase` y `storybook-static`. El job `publish` depende de `verify`, descarga `dist/patterns`, configura identidad git para tags y ejecuta `node scripts/publish-package.mjs` con `VITRAL_RELEASE_APPROVED=true` y `NODE_AUTH_TOKEN` tomado del secret del environment; el script publica con `npm publish` y crea el tag anotado, y un paso posterior empuja `refs/tags/@vitral/patterns@<versión>` a `origin`. No usa `changeset publish` ni autenticación de Yarn. Solo corre con `mode=publish`, rama `main`, variable `VITRAL_NPM_PUBLISH_ENABLED=true` y aprobación del environment `npm-release`.

## Habilitación de la publicación manual

Realizar una sola vez, después de aprobar todos los gates legales y técnicos:

1. En GitHub, ir a **Settings → Environments** y crear `npm-release` con required reviewers (y restricción a la rama `main` si está disponible).
2. Cargar el secret `NPM_TOKEN` dentro del environment `npm-release` (no a nivel de repositorio), con un token de npm habilitado para publicar `@vitral/patterns`.
3. En **Settings → Variables**, crear `VITRAL_NPM_PUBLISH_ENABLED` con valor `true`. Mantenerla ausente o en `false` hasta este momento.
4. Verificar que el CI de `main` esté verde y que el PR de versiones esté fusionado.
5. Ejecutar el workflow `Release` en `main` con `mode=verify`, revisar los artifacts (en especial `vitral-patterns-release` y `vitral-patterns-dist`).
6. Ejecutar el workflow `Release` en `main` con `mode=publish`; el job queda esperando la aprobación de los required reviewers del environment `npm-release`.
7. Aprobar el environment. El job descarga el artifact de `dist/patterns`, ejecuta la verificación previa, publica `dist/patterns` con `npm publish --access public --ignore-scripts`, crea el tag anotado `@vitral/patterns@<versión>` y lo empuja a `origin`.

El pipeline no tiene triggers automáticos de publicación: un merge o un push a `main` nunca alcanzan el job `publish`.

## Verificación post-publicación

Con la versión publicada `<version>`:

```bash
npm view @vitral/patterns version dist-tags
npm view @vitral/patterns@<version> dist.tarball
```

Luego:

1. Instalar `@vitral/patterns@<version>` en un proyecto Angular 20 de prueba y compilar imports desde `.`, `./i18n`, `./foundation`, `./ngx-translate` y `./styles.css`.
2. Revisar la página de npm del paquete: licencia, README, versión y lista de archivos sin stories, specs, fixtures ni showcase.
3. Confirmar que el tag de git y las notas del changelog corresponden a la versión publicada y que el checksum del artifact `vitral-patterns-release` coincide con el tarball generado.
4. Registrar el resultado en el PR o issue del release.

## Rollback y deprecación

No asumir `npm unpublish` como práctica normal: puede afectar lockfiles y cachés de consumidores y npm restringe su uso. Ante un release defectuoso:

1. Publicar una versión patch (o minor si corresponde) con la corrección siguiendo el flujo de changesets; documentar el arreglo en `CHANGELOG.md`.
2. Deprecar la versión defectuosa para avisar a los consumidores:

   ```bash
   npm deprecate @vitral/patterns@<version> "Versión con <problema>; actualizar a <version-corregida>"
   ```

3. Si el problema es de seguridad o licencia, pausar nuevas publicaciones, comunicar el alcance y evaluar con el responsable legal/seguridad si corresponde una acción excepcional de npm.
4. No ejecutar `npm deprecate` ni `npm unpublish` desde el pipeline: son acciones manuales con aprobación explícita.

Si el scope `@vitral` no está disponible al momento de habilitar la publicación, no publicar con ese nombre: crear un change dedicado para renombrar el paquete al fallback (`vitral-ng` o `vitral-ui`) y actualizar `package.json`, workflows, scripts, `RELEASING.md` y README antes del primer publish.
