# platform/release Specification

## Purpose

Definir el pipeline de release de Vitral: versionado con Changesets de `@vitral/patterns`, publicación directa del artefacto compilado con `npm publish`, verificación y empaquetado del paquete, CI sin secretos, pull request de versiones, publicación manual protegida y documentación de gates legales y rollback.

## Requirements

### Requirement: Versionado con Changesets del paquete publicable
El repositorio SHALL versionar y generar el changelog de `@vitral/patterns` con Changesets, declarando solo ese paquete publicable y dejando a `@vitral/fixtures` y showcase fuera de versionado y publicación.

#### Scenario: Versión y changelog del paquete
- **WHEN** se aplica un changeset con `changeset version`
- **THEN** se actualizan la versión y el `CHANGELOG.md` de `projects/patterns` y no se versionan `@vitral/fixtures` ni `projects/showcase`

#### Scenario: Descubrimiento del paquete publicable
- **WHEN** se inspeccionan el workspace de Yarn y `.changeset/config.json`
- **THEN** solo `projects/patterns` figura como paquete publicable, con acceso público y el resto de los proyectos fuera del workspace de release

#### Scenario: Versión embebida en el build
- **WHEN** se ejecuta el build de `patterns` después de versionar
- **THEN** la versión de `dist/patterns/package.json` coincide con la versión de `projects/patterns/package.json`

### Requirement: Publicación del artefacto compilado desde dist/patterns
La publicación SHALL ejecutarse con `npm publish` sobre `dist/patterns` con `--access public` e `--ignore-scripts`, MUST NOT usar `changeset publish` con Yarn ni publicar el código fuente, y tras un publish exitoso SHALL crear un tag anotado `@vitral/patterns@<versión>`.

#### Scenario: Publicación directa del artefacto
- **WHEN** se publica una versión verificada de `@vitral/patterns`
- **THEN** npm publica el contenido de `dist/patterns` con acceso público y sin scripts de ciclo de vida, y no el código fuente

#### Scenario: Tag tras publicación exitosa
- **WHEN** `npm publish` termina con éxito
- **THEN** se crea localmente el tag anotado `@vitral/patterns@<versión>` en el commit actual

#### Scenario: Fallo sin tag
- **WHEN** `npm publish` termina con error
- **THEN** el proceso termina con código distinto de cero y no se crea el tag de la versión

### Requirement: Verificación del manifiesto y exports del paquete
El script `yarn release:verify` SHALL inspeccionar `dist/patterns` y fallar con código distinto de cero si falta `package.json`, README, LICENSE, THIRD_PARTY_NOTICES o `styles.css`, si faltan las exportaciones `.`, `./i18n`, `./ngx-translate`, `./foundation` o `./styles.css`, o si el manifiesto declara devDependencies, `@vitral/fixtures` o peers internos.

#### Scenario: Paquete completo válido
- **WHEN** se ejecuta `yarn release:verify` sobre un build completo de `patterns`
- **THEN** el comando termina con código 0 e informa los exports y archivos verificados

#### Scenario: Archivo o export faltante
- **WHEN** falta `styles.css` o uno de los exports requeridos en `dist/patterns`
- **THEN** `yarn release:verify` termina con código distinto de cero indicando el faltante

#### Scenario: Dependencias y peers inválidos
- **WHEN** el manifiesto incluye `@vitral/fixtures`, devDependencies o un peer interno
- **THEN** la verificación falla; los peers de UI/Angular deben ser compatibles con Angular 20 y `@ngx-translate/core` debe permanecer como peer opcional

### Requirement: Empaquetado verificado y sin publicación
`yarn release:pack` SHALL generar un tarball `.tgz` y su checksum SHA-256 en `dist/release/` a partir de `dist/patterns` sin publicar; la verificación del tarball SHALL inspeccionar su contenido real y fallar si incluye stories, specs, fuentes no publicadas, fixtures, configuración del workspace o archivos faltantes.

#### Scenario: Tarball y checksum generados
- **WHEN** se ejecuta `yarn release:pack` sobre un paquete verificado
- **THEN** `dist/release/` contiene el `.tgz` y su `.sha256`, el checksum valida contra el archivo y no se ejecuta ninguna publicación

#### Scenario: Contenido prohibido en el tarball
- **WHEN** el tarball incluye una story, un spec, `@vitral/fixtures` o una ruta de `projects/showcase`
- **THEN** la verificación falla con código distinto de cero y enumera los archivos prohibidos

### Requirement: Integración continua de calidad sin secretos
El workflow de CI SHALL ejecutarse en pull requests y push a `main` con permisos de solo lectura y lockfile congelado, y SHALL ejecutar lint, tests unitarios, build, tests de Storybook, build de showcase, verificación y empaquetado del paquete y publicación de artifacts; MUST NOT publicar ni usar secretos de npm.

#### Scenario: Pull request fallido
- **WHEN** un pull request rompe lint, tests, Storybook o la verificación del paquete
- **THEN** el workflow de CI falla y no publica nada

#### Scenario: Ejecución exitosa con artifacts
- **WHEN** el workflow de CI completa todas las etapas correctamente
- **THEN** publica artifacts del tarball, del build de showcase y de Storybook, con permisos de solo lectura y sin pasos ni secretos de publicación

### Requirement: Workflow de versiones sin publicación
El workflow de versiones SHALL ejecutarse en push a `main` y abrir o actualizar un pull request de versiones aplicando `changeset version`; MUST NOT ejecutar `changeset publish`, `npm publish` ni recibir un token de npm.

#### Scenario: Changesets pendientes
- **WHEN** llega un push a `main` con cambiosets sin versionar
- **THEN** el workflow abre o actualiza el pull request de versiones y no publica paquetes

#### Scenario: Sin changesets pendientes
- **WHEN** no hay changesets pendientes en `main`
- **THEN** el workflow de versiones no crea un pull request y no publica nada

#### Scenario: Revisión del workflow
- **WHEN** se inspecciona el workflow de versiones
- **THEN** solo ejecuta la acción de versionado con `version-script`, sin `publish-script`, sin `changeset publish` y sin secretos npm

### Requirement: Publicación manual bloqueada por defecto
El único camino de publicación SHALL ser un workflow manual con input explícito, branch `main`, environment protegido y variable de repositorio habilitada; `yarn release:publish` MUST rechazar la ejecución sin aprobación explícita, token y verificación previa del paquete, y el workflow SHALL empujar el tag de versión tras publicar.

#### Scenario: Ejecución manual por defecto
- **WHEN** se dispara el workflow de release con el modo por defecto
- **THEN** solo se ejecutan verificación y empaquetado con artifacts y el job de publicación no se ejecuta

#### Scenario: Publicación sin aprobaciones
- **WHEN** se invoca `yarn release:publish` sin `VITRAL_RELEASE_APPROVED=true`, sin token o sin paquete verificado
- **THEN** el comando falla antes de contactar al registro y explica el requisito faltante

#### Scenario: Publicación aprobada con tag
- **WHEN** el job de publicación se aprueba en el environment `npm-release` y el paquete se publica correctamente
- **THEN** el workflow empuja a `origin` el tag anotado `@vitral/patterns@<versión>` usando autenticación npm de `setup-node` con `NODE_AUTH_TOKEN`

#### Scenario: Sin publicación real ni secretos
- **WHEN** se revisan el repositorio, los scripts y los workflows después de implementar
- **THEN** no hay tokens npm comprometidos ni se ejecutó ningún publish real, y el job de publicación solo existe en el workflow manual condicionado al environment protegido y a la variable habilitada

### Requirement: Documentación y checklist de release
SHALL existir `RELEASING.md` y una sección en el README con el flujo de changesets, gates de scope `@vitral`, licencia definitiva y permiso legal, comandos de verificación y empaquetado, activación de la publicación manual, rollback o deprecación y verificación posterior; los comandos documentados MUST existir en `package.json`.

#### Scenario: Checklist de gates
- **WHEN** se revisa `RELEASING.md` antes de un release
- **THEN** enumera scope `@vitral`, licencia aprobada, permiso legal, CI verde, version PR fusionado, environment protegido y verificación posterior

#### Scenario: Comandos documentados
- **WHEN** se comparan los comandos de release documentados con `package.json`
- **THEN** todos existen y `yarn release:check` puede ejecutarse en local sin publicar

#### Scenario: Rollback documentado
- **WHEN** se consulta la sección de rollback
- **THEN** describe cómo actuar ante un release defectuoso mediante deprecación y nueva versión, sin asumir unpublish como práctica normal
