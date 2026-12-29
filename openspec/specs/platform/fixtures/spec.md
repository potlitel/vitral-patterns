# platform/fixtures Specification

## Purpose

Definir el sistema compartido de escenarios y datos fake de Vitral para que Storybook, showcase y tests consuman los mismos estados de un pattern de forma determinista y segura.

## Requirements

### Requirement: Contrato de escenarios compartidos
La librería `@vitral/fixtures` SHALL exponer colecciones tipadas de escenarios por pattern; cada escenario MUST tener id estable en kebab-case, título y descripción bilingües `es`/`en`, y un payload tipado, y las colecciones MUST poder enumerarse para construir selectores.

#### Scenario: Enumeración de escenarios
- **WHEN** un consumidor importa una colección de escenarios
- **THEN** obtiene una lista con id, título y descripción `es`/`en` no vacíos y payload tipado para cada escenario

#### Scenario: Convención de identificadores
- **WHEN** se definen los escenarios de un pattern
- **THEN** usan los ids estándar `basic`, `empty`, `loading`, `error` y `many-items` cuando el estado aplique, y cualquier id adicional es kebab-case

### Requirement: Determinismo e inmutabilidad de datos fake
Las factories y escenarios SHALL ser deterministas: la misma semilla y parámetros MUST producir los mismos datos e ids en cada ejecución; los escenarios expuestos MUST estar congelados en profundidad para que mutaciones del consumidor no alteren lecturas posteriores.

#### Scenario: Reproducibilidad de factories
- **WHEN** se invoca una factory dos veces con la misma semilla y cantidad
- **THEN** los resultados son profundamente iguales, los ids son únicos y otra semilla cambia el contenido manteniendo la estructura

#### Scenario: Aislamiento de mutaciones
- **WHEN** un consumidor intenta mutar el payload de un escenario expuesto
- **THEN** la operación no altera el valor que recibe una lectura posterior

### Requirement: Datos sintéticos sin red ni información sensible
Los fixtures MUST ser datos sintéticos libres de información personal, clientes o producción; el paquete MUST NOT realizar llamadas de red ni usar fecha actual o aleatoriedad no sembrada al construir sus escenarios.

#### Scenario: Sin dependencias externas ni aleatoriedad no controlada
- **WHEN** se inspeccionan el código y el bundle de `@vitral/fixtures`
- **THEN** no aparecen imports de HTTP, GraphQL, faker o red, ni usos de `Math.random` o `Date.now` para construir escenarios

#### Scenario: Datos seguros
- **WHEN** se revisan los datos de ejemplo
- **THEN** nombres, ids y cualquier dominio o correo son ficticios o de dominio reservado, sin referencias a clientes ni a producción

### Requirement: Escenarios iniciales de demostración
El paquete SHALL incluir una colección inicial de demostración con escenarios `basic`, `empty`, `loading`, `error` y `many-items`, y factories tipadas para generar listas; showcase y Storybook MUST consumir esa colección desde `@vitral/fixtures` sin copias locales.

#### Scenario: Cobertura inicial
- **WHEN** se enumera la colección demo
- **THEN** están los cinco ids y cada payload respeta su tipo: `empty` tiene 0 ítems y `many-items` tiene al menos 50 ítems

#### Scenario: Consumo compartido
- **WHEN** showcase y Storybook importan la colección demo
- **THEN** muestran los mismos datos y no existe una copia local duplicada en sus fuentes

### Requirement: Aislamiento de fixtures respecto de la librería publicable
`@vitral/fixtures` SHALL ser un paquete interno no publicable; el código publicado de `@vitral/patterns` MUST NOT importarlo ni declararlo como dependencia, y la dirección permitida es solo fixtures hacia tipos públicos de patterns.

#### Scenario: Paquete privado
- **WHEN** se inspecciona `libs/fixtures/package.json` y el build
- **THEN** el paquete está marcado como privado y no aparece en `dist/patterns` ni en sus dependencias

#### Scenario: Sin imports en código publicado
- **WHEN** se buscan imports de `@vitral/fixtures` en el código publicado de `projects/patterns`, excluyendo stories y specs
- **THEN** no hay ninguno
