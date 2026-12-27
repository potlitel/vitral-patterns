# platform/foundation Specification

## Purpose

Definir la capa foundation de Vitral: frontera de dependencias de UI, tokens semánticos con temas claro y oscuro, distribución de estilos precompilada y wrappers iniciales para botón e icono.

## Requirements

### Requirement: Frontera de dependencias de UI
Los patterns publicados SHALL consumir componentes, iconos y utilidades de UI a través de la capa foundation de la librería; el código de patterns MUST NOT importar directamente dependencias de UI de terceros.

#### Scenario: Imports de patterns
- **WHEN** se inspeccionan los imports de `projects/patterns` fuera de la carpeta de foundation
- **THEN** no aparecen imports directos a Spartan, ng-icons ni CDK

#### Scenario: API propia de foundation
- **WHEN** foundation expone wrappers o directivas a los patterns
- **THEN** sus tipos públicos son propios de Vitral y no reexportan tipos de las librerías subyacentes

### Requirement: Tokens semánticos y temas claro/oscuro
La librería SHALL definir tokens semánticos con variables CSS propias de Vitral para superficies, texto, marca, estados y bordes, con valores para tema claro y oscuro; los componentes MUST estilizarse con esos tokens y MUST reflejar el cambio de tema sin recompilar.

#### Scenario: Cambio de tema
- **WHEN** se agrega la clase `dark` al elemento raíz
- **THEN** los tokens cambian a sus valores oscuros y un wrapper de foundation actualiza su apariencia

#### Scenario: Sobrescritura de tokens
- **WHEN** un consumidor redefine una variable `--vitral-*` en un contenedor
- **THEN** el componente dentro del contenedor usa el valor personalizado sin modificar el CSS de la librería

### Requirement: Distribución de estilos precompilada
El build de la librería SHALL generar un CSS autocontenido en `@vitral/patterns/styles.css` con tokens y utilidades usadas por la librería, sin el reset preflight de Tailwind; el consumidor MUST poder importarlo sin recompilar Tailwind.

#### Scenario: Artefacto CSS
- **WHEN** se ejecuta el build de `patterns`
- **THEN** `dist/patterns/styles.css` existe, contiene las variables de tema y las clases de los wrappers, y no contiene el preflight de Tailwind

#### Scenario: Consumo sin Tailwind
- **WHEN** un consumidor importa `@vitral/patterns/styles.css` y renderiza un componente con wrapper de foundation
- **THEN** aplica estilos y tema sin agregar el código fuente de la librería a su configuración de Tailwind

#### Scenario: Fuente única de tokens en el workspace
- **WHEN** showcase y Storybook compilan
- **THEN** consumen los mismos tokens semánticos que el CSS publicado de la librería

### Requirement: Wrappers foundation iniciales
Foundation SHALL exponer al menos un wrapper de botón y uno de icono: el botón soporta variantes, tamaños, tipo y estado deshabilitado o cargando con proyección de contenido; el icono renderiza un set curado con tamaño configurable y modo decorativo o etiquetado accesible.

#### Scenario: Botón por variante y estado
- **WHEN** se renderiza el wrapper de botón con una variante, tamaño y estado deshabilitado o cargando
- **THEN** aplica las clases semánticas correspondientes, bloquea la interacción cuando está deshabilitado o cargando y proyecta el contenido esperado

#### Scenario: Icono decorativo
- **WHEN** se renderiza el wrapper de icono sin etiqueta accesible
- **THEN** el icono queda oculto a tecnologías asistivas

#### Scenario: Icono etiquetado
- **WHEN** se renderiza el wrapper de icono con una etiqueta accesible
- **THEN** expone un nombre accesible y deja de ser decorativo

### Requirement: Manifiesto de dependencias de foundation
El manifiesto publicado SHALL declarar las dependencias de UI que foundation necesita como peers compatibles con Angular 20, y MUST NOT exigir Tailwind como dependencia de runtime para consumir el CSS precompilado.

#### Scenario: Revisión de dependencias publicadas
- **WHEN** se inspecciona `dist/patterns/package.json`
- **THEN** declara los peers de UI de foundation y no incluye Tailwind como dependencia obligatoria ni `@vitral/fixtures` como dependencia
