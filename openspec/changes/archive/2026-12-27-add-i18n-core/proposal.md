# Proposal

## Why

Los patterns de Vitral mostrarán textos en español e inglés y deben funcionar tanto en aplicaciones sin infraestructura de traducción como en aplicaciones que ya usan `ngx-translate`. Hoy la librería no tiene un mecanismo propio de i18n: si cada pattern importa el pipe del backoffice, queda acoplado a una dependencia externa y a claves internas de esa aplicación. Un core liviano resuelve diccionarios, locale reactivo, fallback y overrides antes de extraer el primer pattern.

## What Changes

- Crear el secondary entry point `@vitral/patterns/i18n` con proveedor standalone, servicio con locale reactivo basado en signals, diccionarios por defecto `es`/`en`, fallback, interpolación básica, merge de sobrescrituras y helper de testing.
- Usar claves namespaced `vitral.<namespace>.<clave>` (namespace de pattern o `common`) y validar con tests la paridad de claves entre ambos idiomas.
- Crear el secondary entry point opcional `@vitral/patterns/ngx-translate` que registra los diccionarios de Vitral en `TranslateService`, toma el idioma activo de ngx-translate como fuente y mantiene sincronizado el locale del core. `@ngx-translate/core` queda como peer dependency opcional y solo la importa ese entry point.
- Prohibir imports directos a ngx-translate en el core y en los patterns, de modo que el desacople futuro no dependa de cómo se extrajo cada componente.
- Documentar API, claves, interpolación, overrides, utilidades de testing y puente opcional; cubrir el comportamiento con tests unitarios y build de la librería.
- Quedan fuera de este change: extracción de patterns, textos del showcase/docs site, locales adicionales a `es`/`en`, integración con i18n nativo de Angular y publicación npm.

## Capabilities

### New Capabilities

- `platform/i18n`: core liviano de i18n de la librería (diccionarios `es`/`en`, locale reactivo, fallback, interpolación, overrides, testing) y puente opcional a ngx-translate.

### Modified Capabilities

- Ninguna.

## Impact

Afecta a `projects/patterns` (nuevos entry points `i18n` y `ngx-translate`, aliases de TypeScript y specs), `package.json` raíz (devDependency para compilar y probar el puente) y `projects/patterns/package.json` (peer opcional). También actualiza READMEs. No modifica `projects/showcase`, `libs/fixtures` ni `agrimpex-backoffice`; no introduce GraphQL. El scope `@vitral` y el permiso legal de publicación siguen pendientes de confirmación antes del primer publish.
