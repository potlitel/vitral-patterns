# Proposal

## Why

Storybook y el futuro docs site deben mostrar los mismos estados de cada pattern (básico, vacío, cargando, error, muchos ítems) sin duplicar datos ni depender de APIs reales. Hoy `@vitral/fixtures` solo expone un placeholder; sin un contrato compartido y datos deterministas, cada consumidor inventaría sus propios mocks y los ejemplos divergirían del comportamiento real. Este sistema debe existir antes del laboratorio de Storybook y del showcase de documentación.

## What Changes

- Convertir `libs/fixtures` (`@vitral/fixtures`) en una librería interna de escenarios fake y factories tipadas, con un contrato común para consumidores.
- Definir escenarios con id estable en kebab-case, título y descripción bilingües `es`/`en`, y payload tipado; convención de ids estándar (`basic`, `empty`, `loading`, `error`, `many-items`) según aplique al pattern.
- Incorporar una colección inicial de demostración con los cinco estados estándar y factories deterministas por semilla para generar ítems sintéticos.
- Congelar en profundidad los escenarios expuestos para que mutaciones accidentales de un consumidor no contaminen posteriores lecturas; las factories devuelven datos frescos pero reproducibles.
- Prohibir dependencias de red, GraphQL, librerías de faker, aleatoriedad no sembrada o fecha actual en la generación de datos; usar solo datos sintéticos sin PII ni nombres de clientes.
- Integrar la colección demo en la home de showcase y en la story smoke existente para demostrar que ambos consumen el mismo origen; el laboratorio de Storybook y el docs site la reutilizarán después.
- Marcar `@vitral/fixtures` como paquete interno no publicable y liberar a `@vitral/patterns` de cualquier dependencia hacia fixtures.
- Quedan fuera: extracción de patterns, escenarios específicos de cada pattern (se agregan al extraerlos), mocks de HTTP/GraphQL, dependencias externas de datos y publicación de fixtures.

## Capabilities

### New Capabilities

- `platform/fixtures`: contrato de escenarios fake y factories deterministas compartidas entre Storybook y showcase.

### Modified Capabilities

- Ninguna.

## Impact

Afecta `libs/fixtures` (código, tests, manifiesto y README), la home de `projects/showcase`, la story smoke de `projects/patterns` y documentación raíz. No modifica `agrimpex-backoffice`, no agrega dependencias de runtime y no cambia la API pública de `@vitral/patterns`. Los datos deben ser completamente sintéticos; la revisión legal de publicación de code derivado del backoffice sigue siendo un gate aparte antes de npm.
