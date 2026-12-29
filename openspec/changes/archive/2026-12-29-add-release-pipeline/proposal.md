# Proposal

## Why

El workspace ya compila la librería, sus entry points, los estilos y las aplicaciones internas, pero no tiene versionado reproducible, verificación del paquete que se publicaría, CI ni un flujo seguro de release. La publicación npm de `@vitral/patterns` es deseable pero sigue condicionada a la disponibilidad del scope `@vitral`, a la licencia definitiva y a revisión legal. Sin un pipeline que separe versión, verificación y publicación, el primer publish dependería de pasos manuales propensos a error y a filtrar archivos internos.

## What Changes

- Configurar Changesets sobre el paquete publicable `@vitral/patterns` con un workspace mínimo de Yarn y `publishConfig.access` público, dejando fuera de versionado y publicación a `@vitral/fixtures` y showcase; la publicación del artefacto compilado se ejecuta directamente con `npm publish` sobre `dist/patterns` porque `changeset publish` con Yarn no soporta `publishConfig.directory`.
- Crear scripts de verificación del paquete (manifiesto, exports, peers, archivos requeridos y contenido real del tarball) y de empaquetado (`release:pack`) que generen tarball y checksum en `dist/release/` sin publicar.
- Agregar un workflow de CI en pull requests y push a `main` con permisos de solo lectura: instalación con lockfile congelado, lint, tests, build, build y tests de Storybook, build de showcase, verificación del paquete y artifacts; sin secretos ni publicación.
- Agregar un workflow de versiones en push a `main` que use `changesets/action` solo para abrir/actualizar el pull request de versiones, sin `publish`.
- Agregar un workflow manual de release con modo por defecto `verify` y job de publicación deshabilitado por defecto, condicionado a input explícito, branch `main`, variable de repositorio y environment protegido; el script `release:publish` tendrá una guarda que rechaza publicar sin aprobación explícita, token y verificación previa, publica `dist/patterns` con `npm publish`, crea el tag anotado de versión y el workflow lo empuja a `origin`.
- Documentar el proceso en `RELEASING.md` y README con checklist de gates legales (scope `@vitral`, licencia definitiva, permiso legal), activación de publicación manual, rollback/deprecación y verificación posterior.
- Quedan fuera: ejecutar cualquier publicación real en npm, crear credenciales o environments en GitHub, contratar/confirmar el scope `@vitral`, aprobar la licencia definitiva, deploy de showcase/Storybook y configuración de trusted publishing o firma de procedencia (se podrán evaluar antes del primer publish). No se modifica `agrimpex-backoffice`.

## Capabilities

### New Capabilities

- `platform/release`: versionado con Changesets, verificación y empaquetado del artefacto, CI de calidad, pull request de versiones, publicación manual protegida y documentación de release.

### Modified Capabilities

- Ninguna.

## Impact

Afecta a `package.json` raíz (workspace, scripts y devDependencies), `projects/patterns/package.json` y su `ng-package.json` (metadatos, assets y `publishConfig.access`), nuevos `scripts/` Node para verificar/empaquetar/publicar con guarda, `.changeset/`, `.github/workflows/`, `RELEASING.md` y README. No modifica `projects/showcase`, `libs/fixtures` ni `agrimpex-backoffice`; puede requerir ajustes mínimos en la generación de `dist/patterns` para copiar licencia/avisos. Depende de los cinco changes Meta anteriores implementados. No se ejecuta ningún `npm publish` ni `changeset publish` real.
