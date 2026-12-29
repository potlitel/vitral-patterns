# platform/showcase-docs Specification

## Purpose

Definir el sitio de documentación y preview de Vitral en Angular: shell accesible, contenido bilingüe, catálogo y fichas de patterns, playground conectado a fixtures, snippets copiables, guías de consumo y tema foundation.

## Requirements

### Requirement: Shell accesible y rutas del showcase
El showcase SHALL ser una aplicación Angular standalone con shell accesible (landmarks, skip link, foco visible, navegación por teclado y adaptable desde 360px) y rutas lazy para inicio, guía, catálogo de patterns, ficha por id, laboratorio y 404; MUST exponer controles accesibles de locale `es`/`en` y tema claro/oscuro.

#### Scenario: Navegación entre rutas
- **WHEN** se navega a inicio, guía, patterns, laboratorio o una ficha existente
- **THEN** cada ruta renderiza su página con título y landmark principal, la navegación marca el enlace activo y una ruta desconocida muestra la página 404

#### Scenario: Navegación por teclado
- **WHEN** se recorre la página con Tab desde el inicio
- **THEN** el primer foco permite saltar al contenido principal, los controles tienen nombre accesible y el foco es visible

#### Scenario: Viewport móvil
- **WHEN** se muestra el sitio en un viewport de 360px de ancho
- **THEN** el contenido se adapta sin desbordamiento horizontal ni controles fuera de pantalla

### Requirement: Contenido bilingüe con paridad y locale sincronizado
Los textos de UI y el contenido largo del showcase SHALL existir en `es` y `en` con las mismas claves y secciones; el contenido largo MUST vivir en el registro de docs del showcase y no en los diccionarios publicados de `@vitral/patterns`. Al cambiar el locale, la aplicación SHALL actualizar textos visibles, `lang` del documento y título sin recargar.

#### Scenario: Paridad de contenido
- **WHEN** se comparan las estructuras de contenido `es` y `en` del showcase
- **THEN** tienen las mismas claves y secciones, y ningún texto requerido está vacío

#### Scenario: Cambio de idioma
- **WHEN** el usuario cambia el locale de `es` a `en`
- **THEN** los textos visibles pasan a inglés, `document.documentElement.lang` queda en `en` y el título del documento se actualiza en el mismo idioma

#### Scenario: Separación de diccionarios
- **WHEN** se inspeccionan los diccionarios por defecto de `@vitral/patterns` y el build publicado
- **THEN** solo contienen claves de la librería y no incluyen el contenido del showcase

### Requirement: Registro de patterns y fichas de documentación
El showcase SHALL renderizar el catálogo y la ficha de cada pattern desde un registro tipado e inyectable con id slug, título y descripción bilingües, escenarios de fixtures, controles de playground y snippets; el catálogo vacío MUST mostrar un estado vacío accesible y un id inexistente MUST mostrar 404.

#### Scenario: Catálogo vacío inicial
- **WHEN** el registro de patterns no tiene entradas
- **THEN** el catálogo muestra un estado vacío accesible que explica que los patterns se publicarán al extraerse, sin enlaces rotos

#### Scenario: Ficha de pattern
- **WHEN** el registro contiene un pattern con id `demo-pattern` y se navega a `/patterns/demo-pattern`
- **THEN** la ficha muestra título, descripción, playground y snippets del registro, y el catálogo lista ese pattern

#### Scenario: Pattern inexistente
- **WHEN** se navega a `/patterns/id-inexistente`
- **THEN** se muestra la vista 404 accesible con enlace de vuelta al catálogo

#### Scenario: Validación del registro
- **WHEN** se revisan las entradas del registro
- **THEN** los ids son slug kebab-case únicos y los campos bilingües, escenarios, controles y snippets requeridos están presentes

### Requirement: Playground conectado a fixtures compartidas
Cada ficha y el laboratorio SHALL ofrecer un playground que enumere escenarios desde `@vitral/fixtures`, muestre una vista previa en vivo con componentes y tokens de foundation y actualice la preview al cambiar escenario o control; MUST NOT duplicar datos ni usar red.

#### Scenario: Cambio de escenario
- **WHEN** se selecciona otro escenario en el playground
- **THEN** el título y la descripción localizados cambian y la preview recibe los datos del escenario de la colección de fixtures

#### Scenario: Cambio de controles
- **WHEN** se modifica un control booleano, de texto o de selección
- **THEN** la preview refleja el nuevo valor de inmediato sin recargar la página

#### Scenario: Origen compartido de datos
- **WHEN** se revisan las fuentes del showcase y del laboratorio
- **THEN** los escenarios provienen de imports de `@vitral/fixtures`, sin copias locales ni llamadas `fetch` o HTTP

### Requirement: Snippets copiables y guías de consumo
El showcase SHALL mostrar snippets de código copiables en fichas y guías; copiar SHALL usar Clipboard API y anunciar éxito o error en una región `aria-live`, y si la API no está disponible o falla SHALL ofrecer el código seleccionable con un aviso. Las guías SHALL documentar en ambos idiomas instalación, `styles.css`, i18n y puente ngx-translate.

#### Scenario: Copia exitosa
- **WHEN** se activa el botón de copiar de un snippet
- **THEN** `navigator.clipboard.writeText` recibe el código exacto y la región `aria-live` anuncia la copia exitosa

#### Scenario: Clipboard no disponible o rechazado
- **WHEN** la API de clipboard no existe o la promesa se rechaza
- **THEN** se anuncia un error accesible, el código permanece visible y seleccionable y no se produce una excepción no controlada

#### Scenario: Guías alineadas a la API
- **WHEN** se revisan las guías bilingües de consumo
- **THEN** incluyen comandos, importaciones y providers existentes en el workspace y en los exports públicos de `@vitral/patterns`

### Requirement: Tema foundation y build estático
El showcase SHALL consumir los tokens y el preset de foundation en tema claro y oscuro, aplicar o retirar `.dark` en el elemento raíz desde el control de tema y actualizar la apariencia sin recargar; el build de producción SHALL generar el sitio estático en `dist/showcase` con rutas lazy y sin dependencias de backend.

#### Scenario: Alternancia de tema
- **WHEN** se cambia el tema de claro a oscuro
- **THEN** el elemento raíz recibe la clase `.dark`, los tokens computados de foundation cambian y el control refleja su estado de forma accesible

#### Scenario: Build de producción
- **WHEN** se ejecuta `yarn build:showcase`
- **THEN** el comando termina con código 0 y `dist/showcase` contiene `index.html`, assets y chunks de las rutas lazy dentro de los presupuestos de build

#### Scenario: Sin backend
- **WHEN** se inspecciona el bundle y el código del showcase
- **THEN** no existen llamadas a APIs, GraphQL ni URLs de red para cargar documentación o escenarios
