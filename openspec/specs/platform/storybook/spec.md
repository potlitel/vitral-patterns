# platform/storybook Specification

## Purpose

Definir el laboratorio interno de Storybook de Vitral: configuración sobre Angular 20, proveedores de i18n y foundation, catálogo de historias con fixtures, accesibilidad obligatoria, interacciones automatizadas y aislamiento respecto del paquete publicado.

## Requirements

### Requirement: Configuración y build estático del laboratorio
Storybook SHALL ejecutarse con `@storybook/angular` 10.6 sobre Angular 20 y registrar los addons `@storybook/addon-docs`, `@storybook/addon-a11y` y `@storybook/addon-themes`; MUST NOT incluir `@storybook/addon-essentials` y el build estático SHALL completarse en `storybook-static/`.

#### Scenario: Addons registrados
- **WHEN** se inspecciona `.storybook/main.ts`
- **THEN** figuran los addons de docs, accesibilidad y temas, y no aparece el paquete legacy `@storybook/addon-essentials`

#### Scenario: Build estático
- **WHEN** se ejecuta `yarn build:storybook`
- **THEN** el comando termina con código 0 y `storybook-static/` contiene el índice de historias con las stories del laboratorio

### Requirement: Proveedores globales de i18n y tema
El preview global SHALL proveer el i18n de Vitral y los estilos/tokens de foundation, y SHALL exponer en la toolbar un selector de locale `es`/`en` y otro de tema claro/oscuro; al cambiarlos, las historias MUST actualizar sus textos y aplicar o retirar la clase `.dark` sin recargar la página.

#### Scenario: Cambio de locale desde la toolbar
- **WHEN** se cambia el locale global de `es` a `en`
- **THEN** los textos traducidos por las historias se actualizan al inglés y el atributo `lang` del documento queda en `en`

#### Scenario: Cambio de tema desde la toolbar
- **WHEN** se cambia el tema global de claro a oscuro
- **THEN** el elemento raíz recibe la clase `.dark` y los tokens de foundation cambian su valor computado

### Requirement: Historias tipadas con i18n, foundation y fixtures
Las historias SHALL usar CSF tipado (`Meta`/`StoryObj`) y consumir textos vía `@vitral/patterns/i18n`, componentes vía foundation y escenarios desde `@vitral/fixtures`; MUST NOT importar placeholders, copiar datos localmente ni llamar a APIs externas. El laboratorio SHALL incluir historias de botón, icono y una por cada escenario demo estándar.

#### Scenario: Catálogo inicial de historias
- **WHEN** se inspecciona el índice estático de Storybook
- **THEN** existen historias para botón, icono y los cinco escenarios demo `basic`, `empty`, `loading`, `error` y `many-items` alimentados por `demoScenarios`

#### Scenario: Sin placeholders ni red
- **WHEN** se revisan los imports y el código de las historias
- **THEN** no aparecen `PATTERNS_PLACEHOLDER`, `FIXTURES_PLACEHOLDER`, `fetch`, `HttpClient` ni URLs de red, y los títulos/descripciones de fixtures se muestran en el locale activo

### Requirement: Accesibilidad automatizada con axe
El laboratorio SHALL activar `@storybook/addon-a11y` con `parameters.a11y.test = 'error'`, de modo que cualquier violación detectada por axe haga fallar la verificación de la historia; las historias iniciales MUST cumplir sin violaciones y los iconos MUST respetar el modo decorativo o etiquetado accesible.

#### Scenario: Configuración de accesibilidad
- **WHEN** se inspecciona la configuración del preview
- **THEN** `parameters.a11y.test` está establecido en `'error'`

#### Scenario: Historias accesibles
- **WHEN** se ejecuta la verificación de accesibilidad sobre las historias del laboratorio
- **THEN** no se reportan violaciones y los botones solo-icono exponen un nombre accesible

#### Scenario: Violación bloqueante
- **WHEN** una historia contiene un control interactivo sin nombre accesible
- **THEN** la verificación de accesibilidad reporta la violación y el comando de test de historias termina con código distinto de cero

### Requirement: Interacciones y suite automatizada de historias
El laboratorio SHALL incluir al menos una interacción con `play` usando `expect`, `userEvent` o `fn` de `storybook/test`, y `yarn test:storybook` SHALL construir Storybook, servirlo localmente y ejecutar `@storybook/test-runner` con Playwright en modo headless sobre todas las historias, fallando con código distinto de cero ante cualquier error.

#### Scenario: Ejecución completa de historias
- **WHEN** se ejecuta `yarn test:storybook`
- **THEN** se construye y sirve Storybook, se ejecutan todas las historias y sus `play`, y el comando termina con código 0

#### Scenario: Regresión detectada
- **WHEN** una aserción de un `play` falla o una historia incumple accesibilidad
- **THEN** `yarn test:storybook` termina con código distinto de cero

### Requirement: Aislamiento del laboratorio y guía de contribución
El laboratorio SHALL ser una herramienta interna: stories, configuración y dependencias de Storybook MUST quedar fuera de `dist/patterns` y de las dependencias publicadas. El README SHALL documentar cómo ejecutar el laboratorio, crear historias con i18n/fixtures/foundation, verificar accesibilidad y ejecutar el runner con Playwright.

#### Scenario: Paquete publicado aislado
- **WHEN** se inspeccionan `dist/patterns` y `projects/patterns/package.json`
- **THEN** no aparecen archivos de stories, configuración de Storybook ni dependencias de addons o test-runner

#### Scenario: Guía verificable
- **WHEN** se revisa la documentación del laboratorio y se ejecutan los comandos documentados
- **THEN** los scripts existen en `package.json` y la guía describe las convenciones de historias, i18n, fixtures, accesibilidad y el requisito de Chromium para Playwright
