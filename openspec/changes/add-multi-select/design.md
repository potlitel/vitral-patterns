# Design

## Context

Ver `proposal.md` para la motivación. El workspace ya cuenta con la plataforma completa: core i18n reactivo (`@vitral/patterns/i18n`), foundation con tokens, preset y wrappers `VitralButton`/`VitralIcon` (`@vitral/patterns/foundation`), fixtures deterministas (`@vitral/fixtures`), laboratorio de Storybook con axe y Playwright, docs site con registro `PatternDoc`/playground y pipeline de release con verificación del tarball.

La referencia de solo lectura es `agrimpex-backoffice/src/app/shared/ui/ui-multi-select/ui-multi-select.component.ts`: componente standalone `ui-multi-select` con `ControlValueAccessor`, inputs `items`, `bindLabel`, `bindValue` y `placeholder`, output `selectionChange`, búsqueda por `includes`, chips de seleccionados, iconos Lucide y estilos con `@apply w-full`. El backoffice no se modifica.

Deuda de la referencia que este change corrige desde el primer día: `onTouched` nunca se invoca ni existe `setDisabledState`, no hay teclado ni ARIA de combobox/listbox, no hay cierre por click fuera ni Escape, el trigger y el botón de quitar no tienen nombres accesibles, los tipos son `any`, los textos usan claves `TEXT.*` de ngx-translate, los iconos se importan directo de ng-icons y el estilo usa `@apply`.

## Goals / Non-Goals

**Goals:**

- Entregar el primer pattern público de Vitral con API tipada, comportamiento fiel a la referencia y accesibilidad completa de teclado/ARIA.
- Consumir exclusivamente i18n, foundation y estilos de Vitral; cero imports de terceros o de fixtures en el código publicado.
- Proveer escenarios compartidos, stories con axe y un `PatternDoc` con playground y snippets para documentar el pattern desde el día uno.
- Dejar el paquete verificable y versionable con un changeset minor, sin publicar en npm.

**Non-Goals:**

- No modificar `agrimpex-backoffice` ni migrar allí el componente.
- No extraer otros patterns (`filter-pills`, `file-dropzone`, `paginator`) ni componentes de tablas/command palette.
- No agregar estados asíncronos de carga/error, virtualización de listas, selección "seleccionar todo", creación de opciones, grupos, opciones deshabilitadas por ítem ni búsqueda remota o con normalización de acentos.
- No reemplazar el panel por un overlay de CDK ni agregar wrappers nuevos a foundation: los iconos necesarios (`check`, `chevronDown`, `chevronUp`, `x`, `search`) ya existen.
- No publicar en npm ni resolver los gates legales/scope/licencia, que siguen pendientes.
- No introducir pluralización ICU ni un framework de i18n nuevo; se usa interpolación simple de `VitralI18nService`.

## Decisions

### 1. Componente público y API tipada

El pattern vive en `projects/patterns/src/lib/multi-select/`:

```text
multi-select/
  vitral-multi-select.ts
  vitral-multi-select.spec.ts
  vitral-multi-select.stories.ts
```

Se exporta `VitralMultiSelect` y los tipos públicos asociados desde `projects/patterns/src/public-api.ts` (entry point principal `@vitral/patterns`), reemplazando el placeholder `PATTERNS_PLACEHOLDER` que el bootstrap dejó temporalmente. No se crea un secondary entry point: es un pattern más del catálogo principal.

API pública:

```ts
export type VitralMultiSelectValue = string | number;
export type VitralMultiSelectItem = object;

export class VitralMultiSelect implements ControlValueAccessor {
  readonly items = input.required<readonly VitralMultiSelectItem[]>();
  readonly bindLabel = input<string>('name');
  readonly bindValue = input<string>('id');
  readonly placeholder = input<string>();
  readonly ariaLabel = input<string>();
  readonly selectionChange = output<VitralMultiSelectValue[]>();

  writeValue(value: readonly VitralMultiSelectValue[] | null | undefined): void;
  registerOnChange(fn: (value: VitralMultiSelectValue[]) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
}
```

Decisiones de tipado:

- `items` acepta cualquier arreglo de objetos (`readonly object[]`) para que interfaces de dominio como `Port` sean asignables en plantillas estrictas. El acceso a `bindLabel`/`bindValue` se hace con un helper interno seguro que lee la propiedad por nombre, convierte el label a string (vacío si falta) y valida que el valor sea `string | number`; la API no expone `any`.
- No se usa un componente genérico `<T, V>` porque las plantillas Angular no infieren argumentos genéricos de componentes y el tipado en el consumidor se degradaría. La unión `string | number` cubre los ids de la referencia y mantiene compatibilidad con `FormControl`; si en el futuro hace falta otro tipo de valor se evaluará una API de opciones explícita.
- `bindLabel` y `bindValue` conservan sus defaults `name` e `id` para migración literal. La responsabilidad de que las claves existan y los valores sean únicos es del consumidor; el pattern no deduplica ítems.
- `placeholder` es opcional: si está vacío o ausente se resuelve con `i18n.t('vitral.multiSelect.placeholder')`. El input permite sobrescribir el texto desde la app consumidora sin perder el default traducido.
- `ariaLabel` es opcional y se aplica al trigger; si se omite, el nombre accesible del trigger sale de su texto visible (placeholder o contador). El listbox siempre tiene nombre accesible propio. La documentación recomienda pasar un `ariaLabel` contextual.
- `selectionChange` emite un arreglo nuevo de valores; igual que la referencia también se notifica por `onChange` del `ControlValueAccessor`. `writeValue` normaliza `null`/`undefined` a `[]` y deduplica valores.

### 2. Estado, búsqueda y comportamiento de selección

El componente es standalone, `ChangeDetectionStrategy.OnPush`, con signals internos: `isOpen`, `searchTerm`, `selectedValues` y `activeIndex`. Los `computed` derivan:

- `filteredItems`: filtra `items()` por label con `includes` sobre el término normalizado a minúsculas; conserva el orden original.
- `selectedItems`: recorre `items()` y devuelve los que tienen valor en `selectedValues`, por lo que los chips respetan el orden de la lista de entrada y no el orden de selección, igual que la referencia.
- `triggerText`: placeholder traducido si no hay selección; si hay, `selectedCount` interpolado con la cantidad.
- `activeOptionId`: id estable por instancia para `aria-activedescendant`.

Comportamiento:

- El trigger alterna el panel. Al abrir se pone foco en el input de búsqueda; al cerrar se limpian `searchTerm` y `activeIndex`.
- Seleccionar una opción agrega su valor si falta o lo quita si ya está; no admite duplicados. Quitar un chip usa la misma operación de toggle y ambos caminos notifican `onChange` y `selectionChange`.
- `onTouched` se invoca al cerrar el panel tras una interacción y cuando el foco abandona el componente; no se dispara en `writeValue`.
- `setDisabledState(true)` marca el trigger y los botones de quitar como deshabilitados y bloquea apertura, búsqueda y toggle; conserva el valor actual. Al rehabilitar vuelve a operar.
- Un contador de instancias estático genera ids únicos (`vitral-multi-select-<n>`) para `aria-controls`, `aria-activedescendant`, ids de opciones y labels, permitiendo varios patterns en una misma página.

### 3. Accesibilidad y teclado sin dependencias externas

Estructura y atributos:

- Trigger: `<button type="button">` con `aria-haspopup="listbox"`, `[attr.aria-expanded]`, `[attr.aria-controls]="listboxId"`, estado deshabilitado nativo y anillo `focus-visible:ring-ring`. El nombre accesible compone `ariaLabel` con el texto visible del trigger (`${ariaLabel} ${triggerText()}`) cuando `ariaLabel` está presente para cumplir WCAG 2.5.3 *Label in Name* y la regla axe `label-content-name-mismatch`; si se omite, el nombre sale del texto visible.
- Panel: contenedor con input de búsqueda y `<ul role="listbox" [attr.id]="listboxId" aria-multiselectable="true" [attr.aria-label]="listLabel()">`. Cada opción es `<li role="option" [attr.id]="optionId(item)" [attr.aria-selected]="isSelected(item)" [class...]="isActive(i)">` con click para alternar.
- Input de búsqueda: `type="search"` (o `text` con `inputmode`), `placeholder` y `aria-label` con `i18n.t('vitral.common.search')`, `aria-controls="listboxId"`, `aria-activedescendant` apuntando a la opción activa.
- Chips: cada uno muestra el label y un `<button type="button">` cuyo `aria-label` es `i18n.t('vitral.multiSelect.removeItem', { label })`; el icono `x` es decorativo (`VitralIcon` sin `label`).
- Fondo de opción seleccionada/activa con `bg-accent` y texto `text-accent-foreground`; check en `text-primary`; chip con `bg-primary text-primary-foreground`. Se evita `bg-primary` en toda la fila para no perder contraste con texto oscuro. El contraste se valida con axe en Storybook.

Teclado y foco:

- En el trigger: Enter, Espacio y ArrowDown abren el panel y enfocan la búsqueda; ArrowUp también abre (enfoca búsqueda o última opción, a elección de implementación, pero el test verifica apertura).
- En la búsqueda: ArrowDown/ArrowUp mueven `activeIndex` dentro de `filteredItems` (clamp en los extremos), Enter/Espacio alternan la opción activa sin cerrar el panel, Escape cierra y devuelve el foco al trigger.
- Las opciones no son tabbables (`tabindex="-1"`); el foco permanece en la búsqueda mientras se navega, usando `aria-activedescendant`. Tab sale del panel hacia los chips o el siguiente control del documento.
- Click fuera: listener de documento (host listener de Angular + `ElementRef`, sin CDK) cierra el panel si el `target` no está contenido en el host. `focusout` con `relatedTarget` fuera del host también cierra, salvo que el foco vaya a un chip del mismo componente.
- No hay focus trap; Escape y Tab son las salidas explícitas.

### 4. Estilos y frontera foundation

Los estilos se resuelven solo con clases semánticas estáticas y tokens de foundation, sin bloque `styles` con `@apply`:

- Raíz `relative w-full` (la clase `w-full` que antes vivía en `.multi-select-container { @apply w-full; }` pasa a la plantilla).
- Trigger `w-full rounded-md border border-input bg-background px-3 py-2 text-left text-sm text-foreground hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50`, con `border-primary` cuando está abierto.
- Panel `absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-lg`; búsqueda estilizada con tokens `input`, `background`, `foreground` y `ring`; opciones con `hover:bg-muted`, activa/seleccionada `bg-accent text-accent-foreground`; mensaje vacío `text-muted-foreground`.
- Chips `inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground`; botón quitar con `focus-visible:ring` y hover hacia `text-destructive`/`opacity` sin romper contraste.
- Iconos exclusivamente con `VitralIcon`: `chevronDown` cerrado / `chevronUp` abierto en el trigger, `check` en la opción seleccionada y `x` en el chip. Todos decorativos salvo que el consumidor decida lo contrario; el nombre accesible lo aporta el control.

El panel sigue posicionado con `absolute` dentro del host (como la referencia), sin portal. Es una limitación aceptada de v1: si un consumidor lo ubica dentro de un ancestro con `overflow: hidden`, podrá recortarse; un wrapper de overlay en foundation queda como evolución futura. El build de `projects/patterns` ya escanea `projects/patterns/src/**/*.{html,ts}` en `tailwind.config.js`, por lo que las utilidades estáticas entran solas en `dist/patterns/styles.css`.

### 5. Internacionalización `vitral.multiSelect.*`

Se agrega `projects/patterns/i18n/src/lib/dictionaries/vitral-multi-select.dictionary.ts` con shapes espejo `VITRAL_MULTI_SELECT_ES` y `VITRAL_MULTI_SELECT_EN`, y se fusionan en `vitral-dictionaries.ts` junto a `VITRAL_COMMON_*`. El test existente de paridad y regex de claves debe seguir pasando sin cambios.

| Clave | `es` | `en` |
| --- | --- | --- |
| `vitral.multiSelect.placeholder` | `Seleccionar` | `Select` |
| `vitral.multiSelect.selectedCount` | `{{count}} seleccionados` | `{{count}} selected` |
| `vitral.multiSelect.noItems` | `No se encontraron elementos` | `No items found` |
| `vitral.multiSelect.removeItem` | `Quitar {{label}}` | `Remove {{label}}` |
| `vitral.multiSelect.listLabel` | `Opciones` | `Options` |

Para búsqueda se reutiliza `vitral.common.search` (`Buscar`/`Search`) como placeholder y `aria-label` del input. El pattern inyecta `VitralI18nService` y llama `t()` desde la plantilla o desde `computed` que leen `locale()`, de modo que el cambio de idioma es reactivo. No se agregan claves al showcase ni al diccionario común salvo la reutilización indicada; no se usan claves `TEXT.*` ni el pipe de ngx-translate.

### 6. Fixtures compartidas

Se agregan en `libs/fixtures`:

```text
src/lib/factories/multi-select-items.ts
src/lib/scenarios/multi-select-scenarios.ts
```

- `MultiSelectItem = { id: string; name: string }`.
- `createMultiSelectItems({ seed, count })` con defaults fijos, usando `createSeededRng` existente para barajar un catálogo portuario sintético de ciudades y terminales (`port-catalog.ts`) y variar los nombres según la semilla; los ids son estables por índice (`multi-001`, …). Devuelve un arreglo nuevo mutable en cada llamada.
- `MultiSelectScenarioData = { items: readonly MultiSelectItem[]; selectedValues: readonly string[] }`.
- `multiSelectScenarios: VitralScenarioCollection<MultiSelectScenarioData>`, congelada con `deepFreeze`, con títulos y descripciones `es`/`en`:
  - `basic`: 6 ítems, `selectedValues: []`.
  - `empty`: 0 ítems, `selectedValues: []`.
  - `many-items`: 50 ítems, `selectedValues: []`.
  - `preselected`: 6 ítems, `selectedValues` con los dos primeros ids.
- No se crean `loading` ni `error` porque el pattern v1 es sincrónico y no tiene estado de carga/error; la convención de fixtures admite omitirlos cuando el estado no aplica. Si el pattern incorpora estados asíncronos más adelante, se agregan esos escenarios.

La colección se exporta desde `libs/fixtures/src/public-api.ts`. El código publicado de `projects/patterns` no importa fixtures; solo las stories, specs y tests de compatibilidad lo hacen.

### 7. Storybook: stories del pattern

Archivo `projects/patterns/src/lib/multi-select/vitral-multi-select.stories.ts` con título `Patterns/MultiSelect`, componente host con `FormControl<VitralMultiSelectValue[]>`, label/`ariaLabel` obtenido de i18n y un `data-testid` con la selección actual. El host presenta título y descripción del escenario localizados, cantidad de ítems, resumen de seleccionados, atajos de teclado e inspector con valor JSON y eventos `selectionChange`. Se importan `multiSelectScenarios` de `@vitral/fixtures` y se resuelven por id con un helper que falla explícitamente si falta.

Stories exportadas estáticamente:

- `Basic` (`basic`), `Empty` (`empty`), `ManyItems` (`many-items`), `Preselected` (`preselected`) y `Disabled` (escenario `basic` con control deshabilitado).
- `SearchAndSelect` con `play`: abre el panel, escribe un término, selecciona una opción y quita un chip, verificando textos visibles, contador y arreglo emitido usando `userEvent`/`within`/`expect`.
- `KeyboardNavigation` con `play`: enfoca el trigger, abre con Enter, mueve con ArrowDown, selecciona con Enter, cierra con Escape y verifica que el foco vuelve al trigger.
- `RemoveChip` o la interacción de quitar puede cubrirse dentro de `SearchAndSelect`; como mínimo debe existir un `play` de teclado/Escape y uno de búsqueda/selección/quitar.

El host pasa `ariaLabel` localizado y el label visible para que axe no reporte `button-name` ni `label`. Todas las stories quedan bajo `parameters.a11y.test = 'error'` global y deben ser axe-clean en tema claro y oscuro. El archivo vive junto al componente, sigue el glob de `.storybook/main.ts` y queda excluido de `dist/patterns` por `tsconfig.lib.json` (excluye `**/*.stories.ts`) y por `release:verify`.

### 8. Showcase: ficha, preview host y snippets

Archivos nuevos en `projects/showcase/src/app/docs/`:

- `multi-select-preview.ts`: componente host `MultiSelectPreviewComponent implements PatternPreview`, standalone, con inputs de señal `scenario: VitralScenario<MultiSelectScenarioData>` y `controls: PlaygroundControlValues`. Usa `ReactiveFormsModule`, `FormControl<VitralMultiSelectValue[]>` y `VitralMultiSelect`:
  - `items` = `scenario().data.items`, `bindLabel="name"`, `bindValue="id"`.
  - Al cambiar de escenario, un `effect` actualiza ítems y selección (`control.setValue([...selectedValues], { emitEvent: false })`), respetando el estado deshabilitado actual.
  - Control `placeholder` (texto): si está vacío se omite el input para usar el default i18n; si tiene texto se pasa como `[placeholder]`.
  - Control `disabled` (booleano): habilita/deshabilita el `FormControl` con `enable()`/`disable()` para ejercitar `setDisabledState`.
  - `ariaLabel` usa el label visible del campo localizado en `SiteContent` para que el nombre accesible coincida con el texto visible; el i18n interno del pattern sigue resolviendo placeholder, búsqueda, contador y quitar.
  - La preview se presenta como una tarjeta de demostración en vivo: cabecera con título, subtítulo, escenario y estado; campo etiquetado con ayuda; resumen de selección y atajos de teclado; inspector con el valor JSON del `FormControl`, contador y registro de eventos `selectionChange`; aviso de deshabilitado y nota de datos de ejemplo de `@vitral/fixtures`.
  - Expone `data-testid` con los valores seleccionados (`multi-select-selection`), la cantidad de ítems (`multi-select-items`) y los bloques de selección, eventos y estado para tests del playground.
- `multi-select.doc.ts`: `multiSelectPatternDoc: PatternDoc` con `id: 'multi-select'`, `title` (`es`: `Selección múltiple`, `en`: `Multi select`), `description` bilingüe, `scenarios: multiSelectScenarios`, `controls` (`disabled` boolean default `false`, `placeholder` texto default `''`), `preview: MultiSelectPreviewComponent` y `snippets` bilingües/copiables:
  - `multi-select-form`: ejemplo con `ReactiveFormsModule`, `FormControl<VitralMultiSelectValue[]>`, `<vitral-multi-select [items]="ports()" bindLabel="name" bindValue="id" [formControl]="portsControl" ariaLabel="...">`, import de `VitralMultiSelect` desde `@vitral/patterns`.
  - `multi-select-provider`: ejemplo de `provideVitralI18n` y override de claves `vitral.multiSelect.*`, con import de `@vitral/patterns/i18n`.
  - Los snippets deben reflejar la API real y compilar conceptualmente; un spec verifica que no mencionen `ui-multi-select`, `TEXT.*` ni APIs inexistentes.

Registro en `projects/showcase/src/app/app.config.ts`:

```ts
{ provide: VITRAL_PATTERN_DOCS, useValue: [multiSelectPatternDoc] }
```

Los tests que necesiten el registro vacío siguen sobreescribiendo el token o creando su propio `TestBed`; el token conserva su factory `[]` para el contrato del registry. El catálogo mostrará ahora la ficha real y `/patterns/multi-select` renderizará título, descripción, playground y snippets. Se actualiza el texto de estado de la home en `site-content.es.ts`/`site-content.en.ts` para mencionar que el catálogo ya incluye el primer pattern, manteniendo paridad de claves.

### 9. Pruebas y documentación

Specs nuevos o ampliados:

- `vitral-multi-select.spec.ts` con host y `FormControl`: defaults y bindings, placeholder i18n, apertura/cierre, búsqueda case-insensitive, sin resultados, selección/deselección, emisión por `selectionChange`, chips y quitar, `writeValue`, `onTouched`, `setDisabledState`, teclado (apertura, flechas, Enter/Espacio, Escape con foco), click fuera y atributos ARIA/nombres accesibles.
- `vitral-dictionaries.spec.ts` existente cubre paridad; se agrega una aserción de claves `vitral.multiSelect.*` o un spec dedicado de diccionario.
- Specs de fixtures: `multi-select-items.spec.ts` (determinismo, ids únicos, arreglo nuevo) y `multi-select-scenarios.spec.ts` (ids, cantidades, bilingüe, `preselected` consistente, congelamiento).
- Specs de showcase: `multi-select.doc.spec.ts` (`validatePatternDocs([multiSelectPatternDoc])` vacío, snippets alineados, escenarios importados de fixtures) y `multi-select-preview.spec.ts` (cambio de escenario resetea ítems/selección, control disabled deshabilita, placeholder se refleja, selección actualiza testid), además de ajustar tests de app/catálogo si corresponde.

Documentación y release:

- `projects/patterns/README.md`: entry point principal incluye el pattern, sección de uso/API, claves i18n y estilos; quitar menciones al placeholder.
- `README.md` raíz y `projects/showcase/README.md`: actualizar estado (primer pattern real), registro con `multiSelectPatternDoc`, catálogo con ficha y cómo consumir el pattern; `.storybook/README.md` puede indicar que las stories de patterns viven junto al componente.
- Crear changeset minor de `@vitral/patterns` con `yarn changeset` (sin publicar) describiendo el primer pattern público.
- Validación final: `yarn lint`, `yarn test`, `yarn build`, `yarn build:showcase`, `yarn test:storybook`, `yarn release:verify`, `yarn release:pack` y `npx openspec validate add-multi-select --strict`. No ejecutar `npm publish` ni `yarn release:publish`.

## Risks / Trade-offs

- [`bindLabel`/`bindValue` como strings no validan claves en compilación] → Se conserva la API de la referencia y se acota el riesgo con valores `string | number`, helpers seguros y tests; si aparece necesidad real de claves tipadas se evaluará una API de opciones sin romper la actual.
- [Panel `absolute` puede recortarse dentro de contenedores con `overflow: hidden`] → Limitación conocida de v1; se documenta y el wrapper de overlay en foundation queda como evolución.
- [Búsqueda simple con `includes`, sin normalizar acentos] → Fiel a la referencia y suficiente para v1; se documenta como posible mejora futura sin cambiar la API.
- [Contador sin pluralización gramatical] → Se usa texto neutro interpolado (`{{count}} seleccionados` / `{{count}} selected`); el core i18n no tiene reglas de plural en v1. Se puede mejorar cuando el core lo soporte.
- [Cierre por click fuera/foco con listeners de documento] → Se implementa con APIs de Angular sin CDK; los tests cubren click fuera, Escape y foco de retorno para evitar regresiones.
- [Stories y fixtures cerca del código publicado] → `tsconfig.lib.json` excluye stories/specs y `yarn release:verify` falla si se cuelan en `dist/patterns`; la verificación final lo comprueba.
- [Retiro de `PATTERNS_PLACEHOLDER`] → No hay consumidores publicados del placeholder; se actualizan tests, README y búsquedas para que no queden referencias. Rollback trivial en el mismo change.
- [Gates legales/licencia/scope npm] → Siguen fuera de alcance; el changeset no implica publicación y el workflow manual permanece bloqueado por defecto.

## Migration Plan

No hay consumidores externos del paquete ni datos persistidos. En el mismo change se retira `PATTERNS_PLACEHOLDER` y se reemplaza por el export real; se agregan pattern, diccionario, fixtures, stories, ficha y documentación. La adopción en `agrimpex-backoffice` no forma parte de este change: cuando se decida, el consumidor reemplazará `UiMultiSelectComponent` por `VitralMultiSelect`, migrará textos `TEXT.*` a claves `vitral.multiSelect.*` o overrides y aportará `styles.css`/`provideVitralI18n` (o el puente ngx-translate). Rollback: restaurar `public-api.ts` y el placeholder, eliminar el directorio del pattern y sus stories, quitar claves `vitral.multiSelect.*`, la factory/escenarios de fixtures, la ficha del showcase y el changeset; no afecta foundation ni release.

## Open Questions

Ninguna bloqueante. Quedan como evolución futura: búsqueda insensible a acentos, pluralización en el core i18n, overlay con portal desde foundation si aparece un consumidor con `overflow` problemático y estados `loading`/`error` si el patrón incorpora carga asíncrona.
