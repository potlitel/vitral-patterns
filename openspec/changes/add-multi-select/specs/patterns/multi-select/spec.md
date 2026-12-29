# Spec Delta

## Purpose

Definir el pattern público `multi-select` de Vitral: API tipada integrada a formularios, búsqueda y selección múltiple, accesibilidad y teclado, estilos foundation, textos i18n `vitral.multiSelect.*`, escenarios compartidos de fixtures, laboratorio de Storybook y ficha con playground en el showcase.

## ADDED Requirements

### Requirement: API pública tipada del pattern multi-select
La librería `@vitral/patterns` SHALL exportar `VitralMultiSelect` (selector `vitral-multi-select`, standalone, `ControlValueAccessor`) y tipos públicos propios para sus valores, con inputs `items`, `bindLabel`, `bindValue`, `placeholder` y `ariaLabel`, y output `selectionChange`. La API MUST evitar `any`, el pattern MUST NOT importar UI de terceros, ngx-translate ni fixtures, y `PATTERNS_PLACEHOLDER` SHALL retirarse.

#### Scenario: Exportaciones públicas del paquete
- **WHEN** se inspeccionan `projects/patterns/src/public-api.ts` y `dist/patterns/index.d.ts`
- **THEN** se exportan `VitralMultiSelect` y sus tipos públicos asociados, no existe el export `PATTERNS_PLACEHOLDER` y no aparecen tipos `any` en la declaración pública del pattern

#### Scenario: Frontera de dependencias del pattern
- **WHEN** se revisan los imports de `projects/patterns/src/lib/multi-select` y el resultado de `yarn lint`
- **THEN** no hay imports de Spartan, ng-icons, CDK, ngx-translate ni `@vitral/fixtures`, y la regla de ESLint de frontera pasa sin errores

#### Scenario: Valores y bindings por defecto
- **WHEN** se renderiza el pattern con una lista de objetos `{ id: string; name: string }` sin configurar `bindLabel`, `bindValue`, `placeholder` ni `ariaLabel`
- **THEN** usa `name` como etiqueta visible, `id` como valor de cada opción, el placeholder traducido por defecto y emite en `selectionChange` un arreglo de valores `string | number`

### Requirement: Formularios y estado del control
`VitralMultiSelect` SHALL integrarse con Reactive Forms mediante `ControlValueAccessor`: `writeValue` MUST reflejar el arreglo de valores recibido, los cambios de selección MUST notificar a `onChange` y emitir por `selectionChange`, `registerOnTouched` MUST invocarse cuando el control pierde foco o se cierra el panel tras una interacción, y `setDisabledState` MUST bloquear apertura, búsqueda, selección, quitar y foco cuando el control está deshabilitado.

#### Scenario: Escritura de valor inicial
- **WHEN** un consumidor asocia el pattern a un `FormControl<string[]>` con valores preseleccionados mediante `writeValue`
- **THEN** el trigger muestra la cantidad correspondiente, los ítems preseleccionados figuran como seleccionados en el panel y sus chips se renderizan sin emitir cambios no solicitados

#### Scenario: Selección y emisión de cambios
- **WHEN** el usuario selecciona una opción no seleccionada o deselecciona una seleccionada
- **THEN** el valor interno se actualiza, `onChange` recibe el nuevo arreglo, `selectionChange` emite el mismo arreglo y el contador y los chips reflejan el resultado

#### Scenario: Marcar como tocado
- **WHEN** el usuario abre y cierra el panel o interactúa con una opción y luego el control pierde foco
- **THEN** el callback registrado con `registerOnTouched` se invoca al menos una vez

#### Scenario: Control deshabilitado
- **WHEN** el `FormControl` pasa a deshabilitado mediante `setDisabledState`
- **THEN** el trigger queda deshabilitado, no se abre el panel, no se agregan ni quitan selecciones y los botones de quitar quedan deshabilitados

### Requirement: Apertura, búsqueda y selección múltiple
El pattern SHALL mostrar en el trigger el placeholder traducido o el contador de seleccionados y, al abrirse, un panel con búsqueda y lista filtrada por coincidencia parcial e insensible a mayúsculas. La selección MUST alternar valores sin duplicados, los chips MUST permitir quitar y al cerrar el panel MUST limpiarse la búsqueda.

#### Scenario: Abrir y filtrar opciones
- **WHEN** el usuario abre el panel y escribe un término de búsqueda
- **THEN** solo se muestran los ítems cuyo label contiene el término sin distinguir mayúsculas y minúsculas

#### Scenario: Selección múltiple y chips
- **WHEN** el usuario selecciona dos opciones desde el panel
- **THEN** el contador muestra dos seleccionados, cada opción queda marcada como seleccionada y debajo del trigger aparecen dos chips con su label y botón de quitar ordenados según la lista de `items`

#### Scenario: Quitar una selección desde el chip
- **WHEN** el usuario activa el botón de quitar de un chip
- **THEN** el valor se elimina sin duplicados, el chip desaparece, el contador se recalcula y `selectionChange` emite el arreglo restante

#### Scenario: Cerrar el panel limpia la búsqueda
- **WHEN** el usuario cierra el panel después de haber escrito un término de búsqueda
- **THEN** el término queda vacío y, al reabrir, la lista vuelve a mostrar todos los ítems

#### Scenario: Lista vacía o búsqueda sin resultados
- **WHEN** el panel se abre con `items` vacío o el término de búsqueda no coincide con ningún label
- **THEN** se muestra el mensaje traducido de sin resultados y el patrón no produce errores ni excepciones

### Requirement: Accesibilidad y navegación por teclado
El pattern SHALL exponer semántica accesible de combobox/listbox multiselect con nombres accesibles en trigger, búsqueda, opciones y botones de quitar, e iconos decorativos. MUST soportar apertura y navegación por teclado, selección con Enter/Espacio, Escape con retorno de foco al trigger, cierre por click fuera y foco visible con el token de anillo de foundation.

#### Scenario: Atributos ARIA abiertos y cerrados
- **WHEN** se inspecciona el trigger, el panel, la búsqueda, las opciones y los chips en estado cerrado y abierto
- **THEN** `aria-expanded` refleja el estado, `aria-controls` referencia el listbox `aria-multiselectable`, las opciones exponen `role="option"` y `aria-selected` según corresponda, la búsqueda tiene nombre accesible y cada botón de quitar tiene un nombre accesible con el label del ítem

#### Scenario: Navegación y selección con teclado
- **WHEN** el usuario enfoca el trigger, abre con Enter, Espacio o flecha abajo, recorre con flechas y alterna una opción con Enter o Espacio
- **THEN** el foco entra en la búsqueda, la opción activa cambia visualmente, la opción se selecciona, los chips y el contador se actualizan, Tab permite salir del control y el foco permanece usable dentro del panel

#### Scenario: Escape y foco de retorno
- **WHEN** el panel está abierto y el usuario pulsa Escape
- **THEN** el panel se cierra, la búsqueda se limpia y el foco vuelve al trigger

#### Scenario: Click fuera del componente
- **WHEN** el panel está abierto y el usuario hace click en un elemento fuera del componente
- **THEN** el panel se cierra y conserva las selecciones actuales

#### Scenario: Iconos decorativos y foco visible
- **WHEN** se renderizan los iconos del trigger, de las opciones y de los chips, y se navega con teclado
- **THEN** los iconos de `VitralIcon` quedan ocultos a tecnologías asistivas y los controles enfocados muestran el anillo semántico de foco

### Requirement: Internacionalización con claves vitral.multiSelect.*
El pattern SHALL resolver sus textos visibles y accesibles con `VitralI18nService.t()` usando claves `vitral.multiSelect.*` y `vitral.common.search` en los diccionarios `es`/`en`. Los diccionarios MUST mantener paridad y valores no vacíos, la interpolación MUST cubrir contador y quitar, y el patrón MUST reaccionar al cambio de locale sin `TEXT.*`, textos fijos ni `@ngx-translate/*`.

#### Scenario: Paridad y existencia de claves
- **WHEN** se comparan los diccionarios por defecto `es` y `en` y se ejecutan los tests de i18n
- **THEN** existen en ambos idiomas las claves `vitral.multiSelect.placeholder`, `vitral.multiSelect.selectedCount`, `vitral.multiSelect.noItems`, `vitral.multiSelect.removeItem`, `vitral.multiSelect.listLabel` y `vitral.common.search`, con los mismos nombres y valores no vacíos

#### Scenario: Cambio reactivo de idioma
- **WHEN** el locale activo cambia de `es` a `en` con el patrón renderizado
- **THEN** placeholder, búsqueda, contador interpolado, mensaje sin resultados y nombres accesibles de quitar se actualizan en inglés sin recargar

#### Scenario: Interpolación de contador y quitar
- **WHEN** hay dos opciones seleccionadas y el label de una es `Puerto de Buenos Aires`
- **THEN** el trigger muestra el texto de `vitral.multiSelect.selectedCount` con `2` y el botón de quitar expone el texto de `vitral.multiSelect.removeItem` con `Puerto de Buenos Aires`

### Requirement: Estilos foundation y distribución CSS
El pattern SHALL estilizarse con clases semánticas estáticas y tokens de foundation, sin `@apply` ni colores hardcodeados, usando `VitralIcon` del registro existente. El build SHALL incluir las utilidades del pattern en `@vitral/patterns/styles.css` sin preflight, y el tema claro/oscuro MUST reflejarse solo con tokens.

#### Scenario: CSS precompilado con utilidades del pattern
- **WHEN** se ejecuta `yarn build:patterns` y se inspecciona `dist/patterns/styles.css`
- **THEN** el CSS contiene las utilidades estáticas usadas por el pattern (incluida `w-full` y las clases del panel y los chips), conserva los tokens de tema claro/oscuro y no incluye el preflight de Tailwind

#### Scenario: Cambio de tema
- **WHEN** se agrega o retira la clase `dark` en el elemento raíz con el pattern renderizado
- **THEN** las superficies, bordes y textos del trigger, panel, opciones y chips cambian a los tokens oscuros o claros sin recompilar estilos

#### Scenario: Sin estilos de componente con @apply
- **WHEN** se inspecciona el código del pattern en `projects/patterns/src/lib/multi-select`
- **THEN** no existen estilos de componente con `@apply`, la clase `w-full` vive en la plantilla, los iconos usan `VitralIcon` y no hay colores hardcodeados fuera de las clases semánticas

### Requirement: Escenarios compartidos de fixtures para multi-select
`@vitral/fixtures` SHALL exponer una factory determinista de ítems y `multiSelectScenarios` con ids `basic`, `empty`, `many-items` y `preselected`, títulos/descripciones `es`/`en` no vacíos y payload `{ items, selectedValues }`. Los escenarios MUST estar congelados en profundidad, ser sintéticos y consumirse desde fixtures sin copias locales ni imports en el código publicado.

#### Scenario: Cobertura y cantidades de escenarios
- **WHEN** se enumera `multiSelectScenarios`
- **THEN** aparecen exactamente los ids `basic`, `empty`, `many-items` y `preselected` con títulos y descripciones `es`/`en`, con 6, 0, 50 y 6 ítems respectivamente, `basic`/`empty`/`many-items` sin selección y `preselected` con al menos dos valores seleccionados contenidos en los ids de sus ítems

#### Scenario: Determinismo e inmutabilidad
- **WHEN** se invoca la factory dos veces con la misma semilla y cantidad y se intenta mutar la colección o el payload de un escenario
- **THEN** los resultados son profundamente iguales, la mutación no altera lecturas posteriores y los ids de ítems son únicos

#### Scenario: Consumo compartido y aislamiento
- **WHEN** se revisan las stories y la ficha del showcase y se busca `@vitral/fixtures` en el código publicado del pattern
- **THEN** showcase y Storybook importan `multiSelectScenarios` desde `@vitral/fixtures` sin copias propias y el paquete publicado no importa ni declara fixtures

### Requirement: Stories de Storybook con axe e interacciones
El laboratorio SHALL incluir stories CSF tipadas de `VitralMultiSelect` alimentadas por `multiSelectScenarios`, con i18n y foundation, que cubran `basic`, `empty`, `many-items`, `preselected`, deshabilitado e interacciones `play` de búsqueda/selección/quitar y teclado con Escape. Las stories MUST ser axe-clean y quedar fuera de `dist/patterns`.

#### Scenario: Catálogo de historias del pattern
- **WHEN** se inspecciona el catálogo estático de Storybook y se ejecuta `yarn test:storybook`
- **THEN** existen historias del pattern para los estados `basic`, `empty`, `many-items`, `preselected` y deshabilitado, una interacción `play` cubre abrir/buscar/seleccionar/quitar y otra cubre teclado/Escape, y el comando termina con código 0

#### Scenario: Accesibilidad de las historias
- **WHEN** axe analiza las historias del pattern con `parameters.a11y.test = 'error'`
- **THEN** no se reportan violaciones de nombres accesibles, roles, atributos ARIA ni contraste

#### Scenario: Aislamiento de stories en el paquete
- **WHEN** se ejecuta `yarn release:verify` y se inspecciona `dist/patterns`
- **THEN** no aparecen archivos `.stories.ts`, imports de `@vitral/fixtures` ni configuración de Storybook en el paquete

### Requirement: Ficha y playground de multi-select en el showcase
El showcase SHALL registrar un `PatternDoc` con id `multi-select` y título, descripción, escenarios de fixtures, controles, preview host y snippets copiables con la API real. El preview host MUST conectar escenario y controles a `VitralMultiSelect` con `FormControl` y actualizar la vista en vivo; el catálogo y `/patterns/multi-select` MUST mostrarlo y la validación del registro SHALL pasar.

#### Scenario: Registro válido y catálogo
- **WHEN** se ejecuta `validatePatternDocs([multiSelectPatternDoc])` y se navega a `/patterns`
- **THEN** la validación devuelve una lista vacía de problemas y el catálogo muestra la ficha de `multi-select` con enlace localizado a `/patterns/multi-select`

#### Scenario: Ficha y snippets
- **WHEN** se navega a `/patterns/multi-select` en `es` y en `en`
- **THEN** se muestra el título, la descripción y los snippets en el idioma activo, los snippets referencian `VitralMultiSelect` desde `@vitral/patterns` y las claves i18n reales, y no hay errores de consola

#### Scenario: Playground conectado a escenarios y controles
- **WHEN** se cambia el escenario en el playground de `multi-select` o se activa el control de deshabilitado y se escribe un placeholder
- **THEN** la preview actualiza la lista de ítems, la selección preseleccionada del escenario y los inputs reales del pattern sin recargar ni usar red

#### Scenario: Evidencia bilingüe y responsive
- **WHEN** se revisa la ficha en viewport de 360px en ambos locales
- **THEN** no hay desbordamiento horizontal, los controles del playground y del pattern son operables por teclado y los textos del pattern y de la ficha cambian con el locale
