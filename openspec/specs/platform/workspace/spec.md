# platform/workspace Specification

## Purpose

Define el esqueleto reproducible del workspace de patterns: proyectos Angular, empaquetado de la librería, showcase consumidor, Storybook, tooling de calidad y documentación/licenciamiento inicial.

## Requirements

### Requirement: Workspace multi-proyecto Angular
El repositorio SHALL contener un workspace Angular 20 con la librería `patterns` en `projects/patterns`, la aplicación `showcase` en `projects/showcase` y la librería `fixtures` en `libs/fixtures`, con dependencias instalables mediante Yarn 4.

#### Scenario: Estructura del workspace
- **WHEN** se inspecciona la raíz del repositorio
- **THEN** existen `package.json`, `angular.json`, `tsconfig.json` y los tres proyectos declarados en las rutas indicadas.

#### Scenario: Instalación de dependencias
- **WHEN** se ejecuta la instalación con Yarn 4
- **THEN** las dependencias se resuelven sin errores y los scripts raíz quedan disponibles.

### Requirement: Librería patterns empaquetable en Angular Package Format
La librería `patterns` SHALL compilarse con `ng-packagr` generando Angular Package Format en `dist/patterns`, con bundle ESM, declaraciones de tipos y metadatos de Ivy parcial, bajo el paquete `@vitral/patterns` (marca Vitral).

#### Scenario: Build de la librería
- **WHEN** se ejecuta el script de build de `patterns`
- **THEN** se genera `dist/patterns` con `package.json`, bundle FESM2022 y archivos `.d.ts` sin errores.

#### Scenario: Consumo de la librería en strict mode
- **WHEN** un proyecto del workspace importa un símbolo público desde `@vitral/patterns`
- **THEN** la resolución y compilación en TypeScript estricto finalizan sin errores.

### Requirement: Showcase arrancable como consumidor de la librería
La aplicación `showcase` SHALL compilar, servirse localmente y consumir la librería `patterns` mediante el alias del workspace, mostrando una página inicial placeholder.

#### Scenario: Build del showcase
- **WHEN** se ejecuta el build de `showcase`
- **THEN** la aplicación compila sin errores y produce artefactos estáticos.

#### Scenario: Arranque local del showcase
- **WHEN** se sirve `showcase` en desarrollo
- **THEN** la ruta raíz responde con la página inicial sin errores de consola.

### Requirement: Fixtures compartidos
La librería `fixtures` SHALL exponer un punto de entrada importable desde `showcase` y Storybook, con exports placeholder en esta etapa.

#### Scenario: Importación de fixtures
- **WHEN** `showcase` o Storybook importan el paquete `fixtures`
- **THEN** la resolución del workspace funciona y el build no falla.

### Requirement: Storybook base operativo
El repositorio SHALL configurar Storybook para Angular 20 en la raíz con una story smoke, de forma que el servidor de desarrollo y el build estático funcionen.

#### Scenario: Servidor de Storybook
- **WHEN** se ejecuta el script de Storybook
- **THEN** el servidor levanta y sirve la story smoke.

#### Scenario: Build estático de Storybook
- **WHEN** se ejecuta el script de build de Storybook
- **THEN** se genera el sitio estático sin errores.

### Requirement: Tooling de calidad base
El workspace SHALL aplicar TypeScript estricto, ESLint y un runner de tests unitarios, con scripts raíz para build, lint y test.

#### Scenario: Lint del workspace
- **WHEN** se ejecuta el script de lint
- **THEN** los proyectos se analizan sin errores.

#### Scenario: Tests unitarios
- **WHEN** se ejecuta el script de test en modo no interactivo
- **THEN** las pruebas del workspace se ejecutan y finalizan correctamente.

#### Scenario: Error de tipos
- **WHEN** se introduce un error de tipos en un proyecto
- **THEN** el build correspondiente falla por compilación estricta.

### Requirement: Documentación, licencia y contexto OpenSpec
El repositorio SHALL incluir README con propósito, estructura y comandos, LICENSE provisional MIT, `.gitignore` y `openspec/config.yaml` con el contexto del proyecto en español, sin nombres de clientes ni datos internos.

#### Scenario: Revisión de archivos base
- **WHEN** se revisa el primer commit
- **THEN** existen README, LICENSE, `.gitignore` y `openspec/config.yaml` documentando setup, build, test, lint y Storybook.

#### Scenario: Contenido libre de referencias internas
- **WHEN** se busca en el scaffold del repositorio
- **THEN** no aparecen nombres de clientes, secretos ni rutas de producción.

### Requirement: OpenSpec inicializado desde el primer commit
El repositorio SHALL inicializar OpenSpec con perfil core, artefactos en español y el change `bootstrap-patterns-workspace` validando correctamente.

#### Scenario: Configuración en el primer commit
- **WHEN** se inspecciona el primer commit de la rama principal
- **THEN** incluye la configuración de OpenSpec, las skills del agente y `openspec/config.yaml`.

#### Scenario: Validación del change
- **WHEN** se ejecuta `openspec validate bootstrap-patterns-workspace`
- **THEN** la validación finaliza sin errores.
