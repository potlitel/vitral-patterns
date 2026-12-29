# @vitral/patterns

Librería Angular de patterns reutilizables de la marca Vitral. El paquete incluye el primer pattern público `VitralMultiSelect` (`multi-select`), el core de internacionalización y la capa foundation de UI; los patterns nuevos se incorporan sobre esta base.

## Entry points

| Import | Contenido | Dependencias |
| --- | --- | --- |
| `@vitral/patterns` | `VitralMultiSelect` y tipos públicos del pattern (`VitralMultiSelectValue`, `VitralMultiSelectItem`) | Angular |
| `@vitral/patterns/foundation` | Capa técnica de UI: wrappers y utilidades propias, tokens semánticos y preset Tailwind compartido | Angular + peers de UI de foundation |
| `@vitral/patterns/i18n` | Core i18n: diccionarios `es`/`en`, locale reactivo, fallback, interpolación, overrides y helper de testing | Angular |
| `@vitral/patterns/ngx-translate` | Puente opcional que registra y sincroniza los diccionarios con `ngx-translate` | Core i18n + `@ngx-translate/core` (`>=16 <18`, peer opcional) |
| `@vitral/patterns/styles.css` | CSS precompilado de la librería: tokens claro/oscuro y utilidades usadas por los wrappers, sin preflight de Tailwind | Ninguna (solo CSS) |

El entry point `@vitral/patterns/i18n` no importa `@ngx-translate/core` ni `@ngx-translate/http-loader`. Solo el puente puede importar `@ngx-translate/core`.


## Pattern `multi-select`

`VitralMultiSelect` es el primer pattern público de la librería. Es un componente standalone con `ChangeDetectionStrategy.OnPush`, selector `vitral-multi-select`, implementa `ControlValueAccessor` para Reactive Forms y se estiliza solo con clases semánticas estáticas y tokens de foundation.

### API

```ts
import {
  VitralMultiSelect,
  type VitralMultiSelectItem,
  type VitralMultiSelectValue,
} from '@vitral/patterns';
```

| Miembro | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `items` | `input.required<readonly VitralMultiSelectItem[]>()` | — | Lista de objetos de dominio; cada ítem debe tener una clave de label y una de valor únicos |
| `bindLabel` | `input<string>()` | `'name'` | Propiedad del ítem que se muestra como texto de opción y chip |
| `bindValue` | `input<string>()` | `'id'` | Propiedad del ítem cuyo valor (`string` o `number`) se emite |
| `placeholder` | `input<string>()` | `undefined` | Texto opcional; si está vacío o ausente usa `vitral.multiSelect.placeholder` |
| `ariaLabel` | `input<string>()` | `undefined` | Contexto para el nombre accesible del trigger; si se omite, el nombre sale del texto visible |
| `selectionChange` | `output<VitralMultiSelectValue[]>()` | — | Emite el mismo arreglo nuevo que se notifica a `onChange` del `FormControl` |

`VitralMultiSelectValue` es `string | number` y `VitralMultiSelectItem` es `object`. El componente implementa `ControlValueAccessor`: `writeValue` normaliza `null`/`undefined` a `[]` y deduplica valores sin emitir cambios; `registerOnChange` recibe el arreglo al seleccionar o quitar; `registerOnTouched` se invoca al cerrar el panel tras una interacción o al perder el foco fuera del componente; `setDisabledState` deshabilita el trigger y los botones de quitar, bloquea la interacción y conserva el valor.

El atributo `aria-label` del trigger combina `ariaLabel` con el texto visible (placeholder o contador) para cumplir WCAG 2.5.3 *Label in Name* y la regla `label-content-name-mismatch` de axe; el listbox tiene su propio nombre accesible con `vitral.multiSelect.listLabel`.

### Uso con Reactive Forms

```ts
import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  VitralMultiSelect,
  type VitralMultiSelectItem,
  type VitralMultiSelectValue,
} from '@vitral/patterns';
import { provideVitralI18n } from '@vitral/patterns/i18n';

@Component({
  selector: 'app-ports',
  imports: [ReactiveFormsModule, VitralMultiSelect],
  template: `
    <vitral-multi-select
      [items]="ports()"
      bindLabel="name"
      bindValue="id"
      ariaLabel="Puertos"
      placeholder="Elegí tus puertos"
      [formControl]="portsControl"
      (selectionChange)="onSelection($event)"
    />
  `,
})
export class PortsComponent {
  readonly ports = signal<readonly VitralMultiSelectItem[]>([
    { id: 'ar-bue', name: 'Buenos Aires' },
    { id: 'cl-scl', name: 'Santiago' },
  ]);
  readonly portsControl = new FormControl<VitralMultiSelectValue[]>([], {
    nonNullable: true,
  });

  onSelection(values: VitralMultiSelectValue[]): void {
    console.log(values);
  }
}
```

Recordá importar `@vitral/patterns/styles.css` una sola vez en la aplicación y registrar `provideVitralI18n()` en `app.config.ts`.

### Comportamiento, accesibilidad y teclado

- El trigger muestra el placeholder traducido o el contador `selectedCount`; los chips se ordenan según `items` y cada uno permite quitar su selección.
- El panel abre con foco en el buscador y filtra por `includes` insensible a mayúsculas sobre el label; sin coincidencias o con `items` vacío muestra `vitral.multiSelect.noItems`. Al cerrar se limpia la búsqueda.
- Semántica ARIA: trigger con `aria-haspopup="listbox"`, `aria-expanded` y `aria-controls`; panel con `role="listbox"` y `aria-multiselectable="true"`; opciones con `role="option"` y `aria-selected`; búsqueda con `aria-label` de `vitral.common.search`, `aria-controls` y `aria-activedescendant`; botones de quitar con `aria-label` de `vitral.multiSelect.removeItem`.
- Teclado: Enter, Espacio, ArrowDown o ArrowUp abren el panel y enfocan la búsqueda; ArrowDown/ArrowUp mueven la opción activa; Enter/Espacio alternan la opción activa; Escape cierra y devuelve el foco al trigger; Tab sale del control. Un click fuera o un `focusout` fuera del host cierran el panel sin perder las selecciones.
- Los iconos usan exclusivamente `VitralIcon` decorativo (`chevronDown`/`chevronUp`, `check`, `x`), sin imports de Spartan, ng-icons ni CDK.
- El panel está posicionado con `absolute` dentro del host (sin portal en v1); si el componente vive dentro de un ancestro con `overflow: hidden`, el panel puede recortarse.

### Internacionalización

Todas las claves del pattern viven en `projects/patterns/i18n/src/lib/dictionaries/vitral-multi-select.dictionary.ts` y se fusionan con los diccionarios por defecto `es`/`en`:

| Clave | `es` | `en` |
| --- | --- | --- |
| `vitral.multiSelect.placeholder` | `Seleccionar` | `Select` |
| `vitral.multiSelect.selectedCount` | `{{count}} seleccionados` | `{{count}} selected` |
| `vitral.multiSelect.noItems` | `No se encontraron elementos` | `No items found` |
| `vitral.multiSelect.removeItem` | `Quitar {{label}}` | `Remove {{label}}` |
| `vitral.multiSelect.listLabel` | `Opciones` | `Options` |

La búsqueda reutiliza `vitral.common.search` (`Buscar`/`Search`). El componente llama a `VitralI18nService.t()` desde señales `computed`, por lo que todos los textos visibles y accesibles se actualizan al cambiar de locale sin recargar. Las claves se pueden sobrescribir con `provideVitralI18n({ overrides: ... })`.

### Estilos y tokens

El pattern no tiene bloque `styles` ni usa `@apply`: aplica clases semánticas estáticas (`border-input`, `bg-background`, `focus-visible:ring-ring`, `bg-popover`, `border-border`, `shadow-lg`, `max-h-60`, `bg-accent`, `text-accent-foreground`, `bg-primary`, `text-primary-foreground`, `text-muted-foreground`) y tokens de foundation. `yarn build:patterns` escanea la plantilla y publica las utilidades necesarias en `@vitral/patterns/styles.css`, que conserva los tokens claro/oscuro sin preflight de Tailwind; agregar o quitar `.dark` en la raíz cambia la apariencia sin recompilar.

### Storybook y fixtures

Las stories del pattern viven junto al componente en `projects/patterns/src/lib/multi-select/vitral-multi-select.stories.ts`, bajo el título `Patterns/MultiSelect`, usando `multiSelectScenarios` de `@vitral/fixtures` (`basic`, `empty`, `many-items`, `preselected`) y con pruebas `play` de búsqueda/selección/quitar y teclado/Escape. El host muestra el escenario localizado, cantidad de ítems, seleccionados, atajos de teclado e inspector en vivo con el valor del `FormControl` y los eventos `selectionChange`. La ficha y el playground están en el showcase (`/patterns/multi-select`). El código publicado del pattern no importa `@vitral/fixtures`.

## Foundation (capa técnica de UI)

`@vitral/patterns/foundation` es la frontera técnica de UI de la librería. Los patterns consumen wrappers, directivas y utilidades propias desde este entry point; solo foundation puede importar Spartan, ng-icons, CDK y los helpers de composición de clases. Foundation es una capa interna/inestable para los patterns: los consumidores finales usan `@vitral/patterns`; el único artefacto pensado para consumo directo del consumidor es `@vitral/patterns/styles.css`.

### Frontera y regla de imports

- Los archivos de `projects/patterns` fuera de `projects/patterns/foundation` (excepto stories) **no deben importar** `@spartan-ng/*`, `@ng-icons/*` ni `@angular/cdk*`. Para usar un botón, icono, overlay o utilidad de UI, se agrega o amplía un wrapper en foundation y el pattern consume ese wrapper.
- Solo `projects/patterns/ngx-translate` puede importar `@ngx-translate/*`; ningún archivo de la librería puede importar `@ngx-translate/http-loader`.
- La regla de ESLint `no-restricted-imports` hace fallar `yarn lint` si se rompe la frontera de UI o de ngx-translate; el chequeo de fronteras i18n de `yarn test` refuerza la parte de ngx-translate.
- La API pública de foundation expone tipos propios (`VitralButtonVariant`, `VitralButtonSize`, `VitralButtonType`, `VitralIconName`, `VitralIconSize`) y no reexporta tipos de Spartan, ng-icons ni CDK.

### Wrappers iniciales

| Wrapper | Selector | API principal |
| --- | --- | --- |
| `VitralButton` | `vitral-button` | `variant`: `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`; `size`: `sm`, `default`, `lg`, `icon`; `type`: `button` (por defecto), `submit`, `reset`; `disabled` y `loading` (bloquean interacción); proyección de contenido y spinner `loader` al cargar |
| `VitralIcon` | `vitral-icon` | `name`: nombre lógico del registro curado; `size`: `sm` (`1rem`), `md` (`1.25rem`), `lg` (`1.5rem`); `label` opcional; sin `label` usa `aria-hidden="true"`; con `label` expone `role="img"` y `aria-label` |

```ts
import { VitralButton, VitralIcon } from '@vitral/patterns/foundation';
```

```html
<vitral-button variant="default" size="default" (click)="guardar()">
  <vitral-icon name="check" size="sm" />
  Guardar
</vitral-button>

<vitral-button loading aria-busy="true">Cargando…</vitral-button>
<vitral-icon name="search" size="lg" label="Buscar" />
```

### Cómo agregar wrappers e iconos

1. Para un wrapper o directiva nuevo, crear el archivo en `projects/patterns/foundation/src/lib/`, importar las dependencias de UI solo dentro de foundation y exportar el símbolo y sus tipos propios desde `projects/patterns/foundation/src/public-api.ts`.
2. Componentes y directivas usan clases Tailwind estáticas completas (sin concatenar nombres dinámicamente) y no usan `@apply` en estilos de componente. Los tokens semánticos se consumen con las clases del preset (`bg-background`, `text-muted-foreground`, etc.).
3. Para un icono nuevo, importar el icono Lucide en `projects/patterns/foundation/src/lib/icon/vitral-icon.ts`, agregar el nombre lógico a `VitralIconName` y al registro `VITRAL_ICON_REGISTRY`; el pattern sigue usando solo `<vitral-icon name="...">` sin importar `@ng-icons/*`.
4. Después de cambios en foundation, ejecutar `yarn build:patterns` para regenerar `dist/patterns/styles.css` y los bundles/declaraciones; agregar specs en `foundation/src/**/*.spec.ts` y actualizar `THIRD_PARTY_NOTICES.md` si se adapta código o assets de terceros.

### Tokens semánticos

La fuente única de tokens vive en `projects/patterns/styles/tokens.css`, con valores en canales HSL para los temas claro (`:root`) y oscuro (`.dark`). El preset compartido `projects/patterns/tailwind.preset.js` mapea las variables `--vitral-*` a clases semánticas que conservan los nombres usados por los componentes de referencia.

| Variable CSS | Clases Tailwind | Uso |
| --- | --- | --- |
| `--vitral-background`, `--vitral-foreground` | `bg-background`, `text-foreground` | Fondo y texto base |
| `--vitral-card`, `--vitral-card-foreground` | `bg-card`, `text-card-foreground` | Superficies tipo tarjeta |
| `--vitral-popover`, `--vitral-popover-foreground` | `bg-popover`, `text-popover-foreground` | Superficies emergentes |
| `--vitral-muted`, `--vitral-muted-foreground` | `bg-muted`, `text-muted-foreground` | Texto y fondos atenuados |
| `--vitral-accent`, `--vitral-accent-foreground` | `bg-accent`, `text-accent-foreground` | Estados hover/acento |
| `--vitral-primary`, `--vitral-primary-foreground` | `bg-primary`, `text-primary-foreground`, `border-primary` | Marca principal |
| `--vitral-secondary`, `--vitral-secondary-foreground` | `bg-secondary`, `text-secondary-foreground` | Acción secundaria |
| `--vitral-destructive`, `--vitral-destructive-foreground` | `bg-destructive`, `text-destructive-foreground` | Acciones destructivas |
| `--vitral-border` | `border-border` | Bordes de superficies |
| `--vitral-input` | `border-input` | Bordes de controles |
| `--vitral-ring` | `ring-ring` | Anillos de foco |
| `--vitral-radius` | `rounded-lg`, `rounded-md`, `rounded-sm` | Radio base y derivados |
| `--vitral-font-sans` | `font-sans` | Tipografía base |

### Tema claro/oscuro y sobrescritura de tokens

El tema oscuro se activa agregando la clase `dark` al elemento raíz (`document.documentElement.classList.add('dark')` o `class="dark"` en el contenedor raíz). El preset usa `darkMode: 'selector'` de Tailwind 3.4; los valores de `.dark` sobrescriben `:root` y los componentes actualizan su apariencia sin recompilar CSS. Un consumidor también puede redefinir cualquier variable `--vitral-*` en un contenedor para personalizar los componentes de ese subárbol sin tocar el CSS de la librería:

```css
:root {
  --vitral-primary: 262 83% 58%;
}

.mi-contenedor {
  --vitral-background: 210 40% 96%;
}
```

### Importar `@vitral/patterns/styles.css`

El build `yarn build:patterns` genera `dist/patterns/styles.css` y lo expone en el manifiesto publicado como `@vitral/patterns/styles.css`. El archivo contiene solo los tokens y las utilidades usadas por la librería; no incluye el preflight de Tailwind, por lo que no resetea los estilos base de la aplicación consumidora. El consumidor no necesita Tailwind ni agregar la librería a su `content`:

```json
{
  "styles": ["node_modules/@vitral/patterns/styles.css", "src/styles.scss"]
}
```

```scss
/* Alternativa si el bundler resuelve exports de paquetes en CSS: */
@import '@vitral/patterns/styles.css';
```

Importar `styles.css` una sola vez antes de los estilos propios que necesiten sobrescribir utilidades; el paquete declara como peers de UI `@angular/cdk` (`^20.0.0`), `@ng-icons/core` (`^31.4.0`), `@ng-icons/lucide` (`^31.4.0`), `@spartan-ng/brain` (`0.0.1-alpha.707`) y Angular (`^20.3.0`), y como dependencias de runtime `clsx` y `tailwind-merge`. Tailwind no es dependencia de runtime.

## i18n

### Provider y consumo

Configura el core en el bootstrap de la aplicación. `defaultLocale` es `es` por defecto y `fallbackLocale` es `en` por defecto.

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideVitralI18n } from '@vitral/patterns/i18n';

import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideVitralI18n({
      defaultLocale: 'es',
      fallbackLocale: 'en',
    }),
  ],
});
```

`VitralI18nService` expone `locale` como señal reactiva, `t(key, params?)` y `setLocale(locale)`.

```ts
import { Component, inject } from '@angular/core';
import { VitralI18nService } from '@vitral/patterns/i18n';

@Component({
  selector: 'vitral-example',
  template: `
    <button type="button" (click)="i18n.setLocale(i18n.locale() === 'es' ? 'en' : 'es')">
      {{ i18n.t('vitral.common.close') }}
    </button>
    <p>{{ i18n.t('vitral.common.loading') }}</p>
  `,
})
export class ExampleComponent {
  readonly i18n = inject(VitralI18nService);
}
```

Leer `t()` dentro de una plantilla registra la dependencia de la señal `locale`, por lo que el componente se actualiza al cambiar de idioma sin recargar.

### Claves namespaced y diccionarios por defecto

Las claves siguen el contrato `vitral.<namespace>.<clave>`, donde el namespace puede ser `common` o el nombre de un pattern. Las claves iniciales de `vitral.common.*` son:

| Clave | `es` | `en` |
| --- | --- | --- |
| `vitral.common.loading` | `Cargando…` | `Loading…` |
| `vitral.common.clear` | `Limpiar` | `Clear` |
| `vitral.common.close` | `Cerrar` | `Close` |
| `vitral.common.search` | `Buscar` | `Search` |
| `vitral.common.noResults` | `Sin resultados` | `No results` |

Ambos diccionarios tienen exactamente las mismas claves, con valores no vacíos y prefijo `vitral.`. Los textos se resuelven primero en el locale activo; si la clave falta, se usa el `fallbackLocale` configurado y, si tampoco existe, `t()` devuelve la misma clave solicitada sin lanzar error.

### Interpolación

`t()` reemplaza marcadores `{{param}}` con los parámetros recibidos. Los marcadores sin parámetro se conservan tal cual.

```ts
provideVitralI18n({
  overrides: {
    es: { 'vitral.common.itemsSelected': '{{count}} elementos seleccionados' },
  },
});
```

```ts
i18n.t('vitral.common.itemsSelected', { count: 3 });
// => '3 elementos seleccionados'
```

### Sobrescrituras y merge

Las sobrescrituras se pasan por locale como claves planas. Se aplican con merge sobre los diccionarios por defecto sin mutar los diccionarios base ni el otro locale, y cada inyector de Angular mantiene su propia copia. Se aceptan claves nuevas además de las existentes.

```ts
provideVitralI18n({
  overrides: {
    es: {
      'vitral.common.close': 'Cerrar ventana',
      'vitral.common.customAction': 'Acción nueva',
    },
    en: {
      'vitral.common.close': 'Dismiss',
    },
  },
});
```

### Testing

`provideVitralI18nTesting` fija el locale y aplica sobrescrituras para pruebas sin el bootstrap completo de la aplicación.

```ts
import { TestBed } from '@angular/core/testing';
import { VitralI18nService, provideVitralI18nTesting } from '@vitral/patterns/i18n';

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: provideVitralI18nTesting({
      locale: 'en',
      overrides: {
        en: { 'vitral.common.search': 'Find' },
      },
    }),
  });
});

it('resuelve el texto sobrescrito', () => {
  const i18n = TestBed.inject(VitralI18nService);
  expect(i18n.locale()).toBe('en');
  expect(i18n.t('vitral.common.search')).toBe('Find');
});
```

### Puente opcional con ngx-translate

Instala `@ngx-translate/core` (`>=16 <18`) solo si tu aplicación ya usa ngx-translate y agrega `provideVitralI18nWithNgxTranslate` junto al `provideTranslateService` de la aplicación. El puente no configura loaders, `HttpClient` ni el idioma inicial: eso sigue siendo responsabilidad de la app.

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { provideVitralI18nWithNgxTranslate } from '@vitral/patterns/ngx-translate';

import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideTranslateService(),
    provideVitralI18nWithNgxTranslate({
      defaultLocale: 'es',
      fallbackLocale: 'en',
      overrides: {
        es: { 'vitral.common.close': 'Cerrar ventana' },
      },
    }),
  ],
});
```

El puente registra los diccionarios `es` y `en` (defaults + overrides) en `TranslateService`, lee el idioma activo al iniciar, se suscribe a `onLangChange` y sincroniza el locale del core. Si el idioma activo de ngx-translate no es `es`/`en`, Vitral usa el `fallbackLocale` configurado. Cuando se llama a `i18n.setLocale(locale)`, el core delega en `translate.use(locale)` y el cambio vuelve por `onLangChange`, manteniendo una sola fuente de verdad.

Las claves `vitral.*` en ngx-translate son propiedad de Vitral. Para cambiar textos en una app con ngx-translate, usa las sobrescrituras de `provideVitralI18nWithNgxTranslate` en lugar de editar directamente esas claves.

## Building

```bash
yarn build:patterns
```

El build de `ng-packagr` genera el Angular Package Format en `dist/patterns`, incluyendo los bundles FESM2022, las declaraciones `.d.ts`, los manifiestos de `dist/patterns/i18n` y `dist/patterns/ngx-translate`, y el `package.json` raíz con el peer opcional `@ngx-translate/core`.

## Running unit tests

```bash
yarn test
```

Incluye las specs del pattern `multi-select`, las del core i18n, las del puente y el chequeo de fronteras que falla si `@ngx-translate/core` se importa fuera de `projects/patterns/ngx-translate`.

## Publishing

Cuando el scope `@vitral` y la licencia estén confirmados, el paquete se publica desde el artefacto compilado `dist/patterns` con `npm publish --access public`. En el repositorio, el camino protegido es el workflow manual de release documentado en `RELEASING.md`, que verifica el paquete antes de publicar y crea el tag de versión.
