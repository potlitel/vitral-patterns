# Showcase de Vitral Patterns

Sitio de documentación y preview de Vitral construido como aplicación Angular 20 standalone. Consume `@vitral/patterns` (el pattern `VitralMultiSelect`, el core i18n y la capa foundation), los escenarios compartidos de `@vitral/fixtures` y los tokens semánticos de `projects/patterns/styles/tokens.css`. No tiene backend, llamadas de red ni SSR: el build es un SPA estático.

## Rutas

| Ruta | Página | Descripción |
| --- | --- | --- |
| `/` | Inicio | Propósito de Vitral, accesos a guía, catálogo y laboratorio, y estado actual del catálogo |
| `/guia` | Guía de consumo | Instalación, estilos, i18n, testing y puente opcional con ngx-translate, con snippets copiables y anclas (`#guide-install`, `#guide-styles`, `#guide-i18n`, `#guide-testing`, `#guide-ngx-translate`) |
| `/patterns` | Catálogo | Listado alimentado por el registro `VITRAL_PATTERN_DOCS`; la app registra `multiSelectPatternDoc` y conserva un estado vacío accesible si el registro no tiene documentos |
| `/patterns/:id` | Ficha de pattern | Título, descripción, playground conectado a fixtures y snippets del registro; `/patterns/multi-select` documenta el primer pattern y un id inexistente muestra la vista 404 |
| `/laboratorio` | Laboratorio de plataforma | Demo viva del playground con `demoScenarios` de `@vitral/fixtures`, foundation y contador de ítems; no es un pattern público |
| `**` | 404 | Página no encontrada con enlaces al inicio y al catálogo |

Todas las rutas se cargan de forma lazy con `loadComponent` (ver `src/app/app.routes.ts`). El shell (`SiteShell`) aporta landmarks (`header`, `nav`, `main`, `footer`), skip link al `main`, foco gestionado al cambiar de ruta, navegación con `aria-current`, controles de locale `es`/`en` y un control de tema claro/oscuro con `aria-pressed`. El efecto de `App` sincroniza `document.documentElement.lang` y el título del documento con el locale y la ruta activa.

## Comandos

| Comando | Descripción |
| --- | --- |
| `yarn start` | Sirve el showcase en desarrollo (puerto 4200 por defecto) |
| `yarn build:showcase` | Compila el build de producción en `dist/showcase/browser/` |
| `yarn build` | Compila `patterns`, `fixtures` y `showcase` |
| `yarn test` | Ejecuta el chequeo de fronteras i18n y los tests Karma/Jasmine de todos los proyectos |
| `yarn lint` | Ejecuta ESLint con `angular-eslint` sobre el workspace |

Los specs del showcase se pueden filtrar con `yarn ng test showcase --watch=false --include='**/<nombre>.spec.ts'`.

## Arquitectura de contenido bilingüe

```text
projects/showcase/src/app/
  content/
    site-content.types.ts       # SiteContent, LocalizedText, CodeSnippet y secciones de guía
    site-content.es.ts          # Contenido completo en español
    site-content.en.ts          # Contenido completo en inglés
    site-content.ts             # Mapa Record<VitralLocale, SiteContent>
    showcase-content.service.ts # Señal computed derivada de VitralI18nService.locale
  shell/
    site-shell.ts               # Header, navegación, controles de locale/tema, main y footer
    theme.service.ts            # Alterna .dark en document.documentElement
  docs/
    pattern-doc.model.ts        # PatternDoc, PlaygroundControl, PatternPreview y CodeSnippet
    pattern-doc.registry.ts     # Token VITRAL_PATTERN_DOCS y validadores
    multi-select.doc.ts         # Ficha de VitralMultiSelect (escenarios, controles y snippets)
    multi-select-preview.ts     # Demo en vivo del pattern con inspector de FormControl y eventos
    code-block.ts               # Bloque de código escapado con copia y aria-live
  playground/
    playground.ts               # Selector de escenarios, controles y preview vía NgComponentOutlet
    lab-preview.ts              # Preview de plataforma con foundation y demoScenarios
  pages/                        # Páginas lazy de inicio, guía, catálogo, ficha, laboratorio y 404
```

- `VitralI18nService.locale` (de `@vitral/patterns/i18n`) es la única fuente del idioma activo; el locale inicial es `es` y el tema inicial es claro. No se persiste nada en `localStorage`.
- `ShowcaseContentService` selecciona `SITE_CONTENT_ES` o `SITE_CONTENT_EN` mediante una señal `computed`. Ambos archivos implementan el mismo `SiteContent`, y el spec `showcase-content.spec.ts` recorre recursivamente la estructura para exigir paridad de claves, secciones no vacías y el mismo código en los snippets.
- Los textos largos del sitio viven en `content/` y nunca en los diccionarios publicados de `@vitral/patterns`. Los textos de escenarios vienen de `FixtureText` (`es`/`en`) y se eligen con el locale activo.
- Los bloques de código usan interpolación de Angular sobre `<pre><code>` (sin `innerHTML`), copian con `navigator.clipboard.writeText` y anuncian éxito o error en una región `aria-live="polite"`. Si la API no existe o falla, el código permanece seleccionable y se muestra un aviso.
- El tema usa las clases semánticas del preset de Tailwind y los tokens `--vitral-*` de `projects/patterns/styles/tokens.css`; no hay colores hardcodeados en los componentes.

## Contrato `PatternDoc`

El catálogo y las fichas se alimentan de un registro tipado e inyectable definido en `src/app/docs/`:

```ts
import type { Type } from '@angular/core';
import type { VitralScenarioCollection } from '@vitral/fixtures';

interface LocalizedText {
  readonly es: string;
  readonly en: string;
}

interface CodeSnippet {
  readonly id: string;
  readonly language: string;
  readonly code: string;
  readonly title?: string;
}

interface PlaygroundControl {
  readonly key: string;
  readonly label: LocalizedText;
  readonly type: 'boolean' | 'text' | 'select';
  readonly defaultValue: boolean | string;
  readonly options?: readonly { readonly value: string; readonly label: LocalizedText }[];
}

interface PatternPreview {
  // Componente host con inputs de señal `scenario` y `controls`.
  readonly scenario: unknown;
  readonly controls: unknown;
}

interface PatternDoc {
  readonly id: string; // slug kebab-case único
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly scenarios: VitralScenarioCollection<unknown>;
  readonly controls: readonly PlaygroundControl[];
  readonly preview: Type<PatternPreview>;
  readonly snippets: readonly CodeSnippet[];
}
```

El token `VITRAL_PATTERN_DOCS` (`InjectionToken<readonly PatternDoc[]>`) tiene `providedIn: 'root'` con valor por defecto `[]`. `app.config.ts` lo sobrescribe con `[multiSelectPatternDoc]`, de modo que `/patterns` lista Selección múltiple / Multi select y `/patterns/multi-select` muestra su ficha, playground y snippets; si el registro queda vacío, el catálogo muestra su estado vacío accesible. Los helpers `validatePatternDoc` y `validatePatternDocs` verifican ids kebab-case únicos, textos `es`/`en` no vacíos, escenarios con id único, controles válidos (incluido `select` con default dentro de sus opciones) y snippets con id y código no vacíos; los specs de validación usan un `PatternDoc` de ejemplo con `demo-pattern`.

### Cómo agregar un pattern y sus escenarios

1. **Escenarios en fixtures:** crear `libs/fixtures/src/lib/scenarios/<pattern>-scenarios.ts` con el payload del pattern y una colección `VitralScenarioCollection<TuPayload>` con los ids estándar que apliquen (`basic`, `empty`, `loading`, `error`, `many-items`), títulos/descripciones `es`/`en` y datos deterministas congelados. Exportarla desde `libs/fixtures/src/public-api.ts` y cubrirla con los specs de fixtures. El showcase importa esa colección; no se copian escenarios localmente.
2. **Preview host:** crear un componente en `projects/showcase/src/app/testing` o junto a los docs del pattern que declare `scenario` y `controls` como `input.required` (señales). El host traduce el escenario y los controles a los inputs reales del pattern (incluidos `ngModel`/`FormControl` si corresponde) y usa componentes y tokens de foundation para su presentación.
3. **PatternDoc:** crear un objeto `PatternDoc` con `id` kebab-case, `title`/`description` bilingües, `scenarios` importados de `@vitral/fixtures`, `controls`, `preview` y `snippets` con la API real.
4. **Registro:** proveer el documento en `app.config.ts` sobrescribiendo el token:

   ```ts
   import { VITRAL_PATTERN_DOCS } from './docs/pattern-doc.registry';
   import { multiSelectPatternDoc } from './docs/multi-select.doc';

   export const appConfig: ApplicationConfig = {
     providers: [
       // ...providers existentes
       { provide: VITRAL_PATTERN_DOCS, useValue: [multiSelectPatternDoc] },
     ],
   };
   ```

5. **Validación y pruebas:** agregar un spec que llame a `validatePatternDocs([multiSelectPatternDoc])` y espere `[]`, y cubrir catálogo, ficha y playground con el token sobrescrito. Al terminar, ejecutar `yarn lint`, `yarn test` y `yarn build:showcase`.

`multiSelectPatternDoc` (`docs/multi-select.doc.ts`) es la implementación de referencia: usa `multiSelectScenarios` de `@vitral/fixtures`, controla `disabled` y `placeholder`, monta `MultiSelectPreviewComponent` (que sincroniza escenario, selección y estado deshabilitado con un `FormControl<VitralMultiSelectValue[]>`) y publica los snippets `multi-select-form` y `multi-select-provider` con la API real. La preview es una tarjeta de demostración en vivo con cabecera de escenario y estado, campo etiquetado con ayuda, resumen de selección, atajos de teclado, inspector con valor JSON del `FormControl`, registro de eventos `selectionChange` y nota de datos de ejemplo; sus textos bilingües viven en `content/site-content.*.ts` bajo `previews.multiSelect`.

## Fallback de SPA para hosting

`yarn build:showcase` genera un sitio estático en `dist/showcase/browser/` con `index.html`, assets y chunks lazy. El router usa `base href="/"`; para desplegarlo en un subdirectorio hay que ajustar el `<base href>` del `index.html` generado o la opción `baseHref` del build.

Como las rutas son del lado del cliente, el servidor debe servir archivos existentes y reescribir cualquier ruta desconocida a `/index.html` para que los deep links como `/patterns/multi-select`, `/guia` o `/laboratorio` carguen la app en lugar de devolver 404:

```nginx
# Nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

```text
# Netlify / Vercel (archivo _redirects o rewrite equivalente)
/*    /index.html    200
```

```apache
# Apache (.htaccess)
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ /index.html [L]
```

Sin backend ni variables de entorno: todo el contenido y los escenarios viajan en el bundle estático.

## Verificación de accesibilidad y responsive

Verificación manual/automatizada realizada el 2026-12-28 sobre el build de producción (`dist/showcase/browser/`) servido con fallback de SPA a `/index.html`, en Chromium headless con viewport de 360×800 mediante Playwright:

- **Rutas ES y EN:** `/`, `/guia`, `/patterns`, `/patterns/demo-pattern` (ruta de ejemplo del spec en ese momento; hoy `/patterns/multi-select`), `/laboratorio` y `/ruta-inexistente` en ambos idiomas. En las 12 combinaciones `scrollWidth` fue 360 (igual al viewport), sin elementos desbordados fuera del viewport, sin controles fuera de pantalla, sin controles sin nombre accesible y con un único `h1`, landmarks de shell (`header`, `nav` etiquetado, `main#main-content` con `tabindex="-1"`, `footer`) y enlace activo en la navegación.
- **Teclado:** el primer `Tab` enfoca el skip link visible (`Saltar al contenido principal`, 210×24 px en la esquina superior izquierda) con anillo de foco visible; `Enter` mueve el foco a `main#main-content` con foco visible. El recorrido completo con `Tab` visitó 12/12 elementos en `/`, 28/28 en `/guia`, 9/9 en `/patterns` y 13/13 en `/laboratorio`, todos con indicador de foco visible (`ring`) y dentro del viewport.
- **Locale y tema:** el cambio `ES`/`EN` actualiza textos, `lang`, `title` y enlace activo sin recargar (marcador en memoria preservado) y refleja `aria-pressed`; el control de tema agrega/retira `.dark`, cambia `--vitral-background` computado y refleja `aria-pressed` sin recargar.
- **Laboratorio:** los escenarios `basic` (6 ítems) y `many-items` (50 ítems) mantienen 360 px sin overflow horizontal; el filtro por estado actualiza contador y lista (22 activos), el checkbox oculta el contador y el control de texto actualiza el título de la preview.
- **Hallazgos corregidos:** la carga inicial de una ruta profunda robaba el foco al `main` (ahora `SiteShell` ignora el primer `NavigationEnd` y el skip link sigue siendo el primer foco en deep links); el `<pre>` desplazable recibió anillo de foco visible; se agregó una regla `prefers-reduced-motion` para desactivar animaciones y transiciones.
- **Consola/red:** sin errores de consola, `pageerror` ni requests fallidos. El fallback de SPA resolvió las cargas directas de rutas profundas.
- **Ficha `/patterns/multi-select` (2026-12-29):** revisada en Firefox headless con viewport de 360×800, en `es` y `en`. En ambos idiomas `scrollWidth` fue 360 (sin overflow horizontal), el `h1` y el `document.title` reflejaron el título traducido y el panel del listbox quedó dentro del viewport. Con teclado, `Enter` abrió el panel y enfocó el buscador, las flechas movieron la opción activa (`aria-activedescendant`), `Enter`/`Espacio` seleccionaron y actualizaron contador, chips y testid de selección (`["multi-001"]`), `Escape` cerró el panel y devolvió el foco al trigger; los textos accesibles (buscador, listbox, botón de quitar) cambiaron al alternar el locale y no hubo errores de consola.
