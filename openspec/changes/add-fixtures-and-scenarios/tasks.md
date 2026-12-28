# Tasks

## 1. Contrato y factories deterministas

- [x] 1.1 Definir y exportar en `@vitral/fixtures` los contratos `FixtureText`, `VitralScenario`, `VitralScenarioCollection` y el helper interno de congelamiento profundo; verificar con `yarn build:fixtures` que las declaraciones se generan y que el tipo de escenario exige id, título/descripción bilingües y payload.
- [x] 1.2 Implementar las factories deterministas con semilla y cantidad (`createDemoItems` y helpers internos de PRNG) sin `Math.random`, `Date.now` ni dependencias externas; verificar con specs que la misma semilla produce datos profundamente iguales, otra semilla cambia el contenido y los ids son únicos.

## 2. Escenarios iniciales y consumidores

- [x] 2.1 Crear la colección inicial `demoScenarios` con `basic`, `empty`, `loading`, `error` y `many-items` (≥50 ítems), títulos y descripciones `es`/`en`, payload tipado y congelado; reemplazar el placeholder de la API pública por los nuevos exports y verificar con specs la enumeración, los cinco ids, las cantidades y los textos bilingües.
- [x] 2.2 Marcar `libs/fixtures/package.json` como `"private": true`, actualizar descripción/README del paquete y verificar con `yarn build:fixtures` que el paquete se genera con la marca de privado y sin errores.
- [x] 2.3 Actualizar la home de `projects/showcase` y la story smoke de `projects/patterns` para consumir `demoScenarios` desde `@vitral/fixtures` sin copias locales ni placeholders de fixtures; ajustar el spec de showcase y verificar con `yarn test`, `yarn build:showcase` y `yarn build:storybook`.
- [x] 2.4 Agregar una spec de aislamiento que compruebe que `demoScenarios` está congelado en profundidad y que una lectura posterior conserva los datos tras un intento de mutación; verificar que la suite de fixtures pasa.

## 3. Guardas de seguridad, documentación e integración

- [x] 3.1 Verificar en `libs/fixtures/src` y en `dist/fixtures` que no hay imports de HTTP/GraphQL/faker/red ni usos de `Math.random`/`Date.now`, y que los datos de ejemplo son sintéticos sin PII ni nombres de clientes; documentar el resultado de la revisión.
- [x] 3.2 Documentar en `libs/fixtures/README.md` y el README raíz el contrato de escenarios, ids estándar, título/descripción bilingües, determinismo, inmutabilidad, datos sintéticos, cómo agregar escenarios de un pattern nuevo y la regla de que fixtures es privado y no lo importa el código publicado de patterns; verificar que las rutas y comandos documentados existen.
- [x] 3.3 Ejecutar `yarn lint`, `yarn test`, `yarn build` y `yarn build:storybook` en limpio; verificar con búsqueda que el código publicado de `projects/patterns` (excluyendo stories/specs) no importa `@vitral/fixtures` y que `dist/patterns` no lo referencia, y confirmar que todos los comandos terminan con código 0.
- [x] 3.4 Ejecutar `openspec validate add-fixtures-and-scenarios --strict` y revisar `git status`; verificar que no hay errores ni cambios fuera del alcance previsto.

## Workflow follow-up

- Archivar el change al aprobar la revisión y verificar que se consolide `openspec/specs/platform/fixtures/spec.md`.
- Iniciar el siguiente change Meta: `add-storybook-lab`.
