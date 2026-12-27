# platform/i18n Specification

## Purpose

Definir el comportamiento del core i18n propio de la librería y de su puente opcional a ngx-translate, para que los patterns resuelvan textos `es`/`en` de forma reactiva sin acoplarse a la aplicación consumidora.

## Requirements

### Requirement: Proveedor y servicio de i18n de la librería
La librería SHALL exponer un proveedor standalone para configurar idioma inicial, idioma de respaldo y sobrescrituras, y un servicio inyectable con el locale activo como señal reactiva y una operación para cambiarlo.

#### Scenario: Configuración inicial
- **WHEN** una aplicación usa el proveedor con locale inicial `en`
- **THEN** el locale activo es `en` y las traducciones se resuelven en inglés

#### Scenario: Cambio reactivo de locale
- **WHEN** el consumidor cambia el locale de `es` a `en` mediante el servicio
- **THEN** la señal activa se actualiza y un componente que lee traducciones refleja el nuevo idioma sin recargar

### Requirement: Diccionarios por defecto namespaced
El core SHALL incluir diccionarios completos en español e inglés para las claves de la librería, namespaced bajo `vitral.<namespace>.<clave>` (`common` o un pattern), y MUST resolver las claves con el mismo contrato en ambos idiomas.

#### Scenario: Paridad de claves
- **WHEN** se comparan los diccionarios por defecto `es` y `en`
- **THEN** tienen exactamente las mismas claves, todas con prefijo `vitral.` y valores no vacíos

#### Scenario: Aislamiento de nombres
- **WHEN** se revisan las claves por defecto
- **THEN** ninguna usa namespaces de una aplicación consumidora ni las claves internas del backoffice

### Requirement: Fallback e interpolación
Cuando una clave no existe en el locale activo, el core SHALL resolverla con el diccionario de respaldo; si tampoco existe, SHALL devolver la clave solicitada sin lanzar error. La interpolación SHALL reemplazar marcadores `{{param}}` con los parámetros recibidos.

#### Scenario: Fallback por clave ausente
- **WHEN** falta una clave en `es` pero existe en el diccionario de respaldo `en`
- **THEN** se devuelve el valor de `en`

#### Scenario: Clave inexistente
- **WHEN** la clave no existe ni en el locale activo ni en el de respaldo
- **THEN** la operación devuelve la misma clave sin lanzar excepción

#### Scenario: Interpolación
- **WHEN** se traduce una clave con marcador `{{count}}` y se pasa `count: 3`
- **THEN** el texto resultante contiene `3` en el lugar del marcador

### Requirement: Sobrescritura y merge de diccionarios
El consumidor SHALL poder suministrar diccionarios de sobrescritura por locale al configurar el proveedor; las claves provistas MUST hacer merge sobre los valores por defecto sin eliminar las no sobrescritas ni mutar los diccionarios base.

#### Scenario: Override parcial
- **WHEN** el consumidor sobrescribe una clave en `es` y agrega una clave nueva
- **THEN** la traducción usa los valores nuevos, conserva el resto de los defaults de `es` y no altera el diccionario `en`

#### Scenario: Aislamiento de configuraciones
- **WHEN** dos inyectores de Angular configuran sobrescrituras distintas
- **THEN** cada uno resuelve sus propios valores sin contaminar al otro

### Requirement: Utilidades de testing
La librería SHALL proveer un helper de providers para tests que fije el locale y aplique sobrescrituras sin requerir el bootstrap completo de una aplicación.

#### Scenario: Providers de testing
- **WHEN** una suite configura el helper con locale `en` y una sobrescritura
- **THEN** el servicio inyectado resuelve ese locale y el texto sobrescrito sin compilar la aplicación raíz

### Requirement: Consumo de textos por el core
Los textos de la librería SHALL consumirse mediante el core i18n; los patterns MUST NOT importar ngx-translate directamente ni declarar claves fuera de los diccionarios por defecto.

#### Scenario: Consumo en patterns
- **WHEN** se inspeccionan los imports de los patterns de la librería
- **THEN** ninguno importa `@ngx-translate/core` ni `@ngx-translate/http-loader`

#### Scenario: Cobertura de claves
- **WHEN** un pattern usa una clave en su plantilla o lógica
- **THEN** esa clave existe en los diccionarios por defecto `es` y `en`

### Requirement: Puente opcional a ngx-translate
El puente opcional SHALL vivir en un secondary entry point separado que use `@ngx-translate/core` como peer opcional, registre los diccionarios de Vitral en ngx-translate y sincronice el idioma activo entre ambos sin exigir la dependencia al resto de la librería.

#### Scenario: Registro y sincronización desde ngx-translate
- **WHEN** una aplicación con ngx-translate instala el puente y cambia el idioma activo en ngx-translate
- **THEN** las claves `vitral.*` están registradas para `es` y `en` y el locale de Vitral refleja el idioma activo de ngx-translate

#### Scenario: Cambio de idioma desde Vitral
- **WHEN** el puente está activo y se invoca el cambio de locale del servicio de Vitral
- **THEN** ngx-translate pasa a ese idioma y ambos servicios quedan alineados

#### Scenario: Sobrescrituras a través del puente
- **WHEN** se configuran sobrescrituras al instalar el puente
- **THEN** las claves traducidas por ngx-translate usan el valor sobrescrito

#### Scenario: Uso sin ngx-translate
- **WHEN** un consumidor usa solo `@vitral/patterns/i18n` sin instalar `@ngx-translate/core`
- **THEN** el build del consumidor y la traducción de claves funcionan sin resolver el entry point del puente
