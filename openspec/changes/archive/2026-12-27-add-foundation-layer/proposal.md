# Proposal

## Why

Los patterns que se van a extraer del backoffice usan clases semánticas, botones, iconos y primitivas de Spartan. Si cada pattern importa esas dependencias directo, el desacople futuro de Spartan/Tailwind/ng-icons obliga a tocar todos los componentes y cada pattern arrastra su propio criterio visual. Antes de extraer `multi-select` hace falta una capa foundation que concentre dependencias de UI, defina tokens semánticos y resuelva cómo se distribuyen los estilos al consumidor.

## What Changes

- Crear el secondary entry point `@vitral/patterns/foundation` como frontera técnica de UI: los patterns consumen wrappers, directivas y utilidades propias; solo foundation importa Spartan, ng-icons, CDK y helpers de clases.
- Exponer wrappers iniciales propios para botón (`vitral-button`) e icono (`vitral-icon`), con API tipada de Vitral y sin reexportar tipos de terceros.
- Definir tokens semánticos con variables CSS propias (`--vitral-*`) para tema claro y oscuro (superficies, texto, marca, estados, bordes, foco y radio), mapeados por un preset Tailwind 3.4 compartido que conserva los nombres de clases semánticas usados por los componentes de referencia.
- Decidir la distribución de estilos v1 como CSS precompilado en `@vitral/patterns/styles.css`: tokens más utilidades usadas por la librería, sin preflight de Tailwind, importable por el consumidor sin recompilar Tailwind.
- Mantener la base v1 en Angular 20 con wrappers compatibles con Spartan helm y Tailwind 3.4, con versiones fijadas y validadas; no adoptar el CLI actual de Spartan ni migrar a Tailwind 4 en este change.
- Agregar pruebas unitarias de wrappers/tokens, una prueba concreta en showcase con botón, icono y cambio de tema, y avisos de terceros/licencias.
- Quedan fuera: extracción de patterns, catálogo público de primitivas, wrappers no usados por los primeros patterns, docs site bilingüe y publicación npm.

## Capabilities

### New Capabilities

- `platform/foundation`: capa técnica de UI de Vitral con frontera de dependencias, tokens semánticos claro/oscuro, distribución de estilos precompilada y wrappers iniciales de botón e icono.

### Modified Capabilities

- Ninguna.

## Impact

Afecta a `projects/patterns` (nuevo entry point `foundation`, estilos y assets de build), `projects/patterns/package.json` (peers de UI y manifest publicado), configuración de Tailwind/estilos de `projects/showcase` y `.storybook`, `package.json` raíz y `eslint.config.js`. No modifica `agrimpex-backoffice` ni `libs/fixtures`. Requiere confirmar licencias/atribución de piezas compatibles con Spartan y revisar la distribución de estilos antes de publicar; el scope npm y permiso legal siguen pendientes.
