# Design

## Context

Ver `proposal.md` para la motivación. El bootstrap creó `projects/showcase` como app Angular standalone con una sola ruta y una home con placeholders. Los changes previos agregan `@vitral/patterns/i18n`, foundation (tokens, preset, `vitral-button`, `vitral-icon`), `@vitral/fixtures` con `demoScenarios` y el laboratorio de Storybook. `add-foundation-layer` deja una sección temporal en la home con botón, icono y switch de tema que este change reemplaza por el sitio real.

El sitio debe documentar los patterns que se extraerán después (`multi-select` primero), pero todavía no existen fichas reales. El diseño debe permitir construir y probar catálogo, ficha y playground ahora, sin inventar patterns ni publicar primitivas de foundation como si fueran patterns.

## Goals / Non-Goals

**Goals:**

- Entregar un docs site bilingüe (`es`/`en`) navegable, accesible y adaptable, listo para recibir fichas de patterns.
- Reutilizar sin duplicar el i18n, los tokens y los escenarios de fixtures ya definidos.
- Tener un contrato de ficha de pattern que cubra documentación, playground, escenarios y snippets, probado con datos de ejemplo.
- Ofrecer guías de consumo reales y snippets copiables que sirvan al usuario final.
- Mantener el sitio como app estática sin backend ni dependencias de UI adicionales.

**Non-Goals:**

- No extraer `multi-select` ni crear patterns reales en este change.
- No implementar SSR, prerender, generación de sitemap ni SEO avanzado; se documenta el fallback de rutas para hosting estático.
- No agregar framework de docs, syntax highlighter pesado, librería de componentes extra ni fuente externa.
- No persistir preferencias de tema/locale en backend ni localStorage en v1; defaults deterministas (`es`, claro).
- No modificar Storybook, la librería publicable ni el pipeline de release.

## Decisions

### 1. Rutas y shell del docs site

La app mantiene Angular standalone y router. Se definen rutas lazy con `loadComponent`:

- `/` — Inicio: propósito de Vitral, accesos a guía, patterns y laboratorio, estado actual.
- `/guia` — Guía de consumo con secciones ancladas: instalación, estilos (`styles.css`), i18n y puente opcional `ngx-translate`. En v1 es una página con secciones; si crece se dividirá en subrutas sin romper enlaces.
- `/patterns` — Catálogo alimentado por el registro de patterns; muestra estado vacío accesible mientras no haya patterns extraídos.
- `/patterns/:id` — Ficha de pattern; si el id no existe muestra la vista 404.
- `/laboratorio` — Demo de plataforma con `demoScenarios`, foundation y el playground reutilizable; no se presenta como pattern público.
- `**` — 404 accesible con enlace al inicio y al catálogo.

El shell (`App` + `SiteShell`) incluye skip link al `<main>`, header con marca/navegación, controles de locale y tema con nombres accesibles, `main` con foco gestionado al navegar y footer mínimo. Se usa `RouterLinkActive` con `aria-current` en la navegación. Los títulos de página se actualizan con `Title` según el locale y la ruta activa, y un efecto sincroniza `document.documentElement.lang`. No se usa SSR; el build genera un SPA estático en `dist/showcase` y la documentación de release/hosting indicará rewrite a `index.html` para deep links.

### 2. Contenido bilingüe separado del i18n de la librería

`VitralI18nService` sigue siendo la única fuente del locale activo (para que los patterns dentro del playground reaccionen al mismo idioma). El showcase no agrega claves de sitio a los diccionarios de la librería ni abusa de `overrides`: crea su propio registro tipado de contenido en `projects/showcase/src/app/content/` con estructura `Record<VitralLocale, SiteContent>`, donde `SiteContent` contiene textos de shell, páginas de guía, metadatos de laboratorio y mensajes de UI. Un `ShowcaseContentService` expone una señal `computed` que selecciona el contenido según `i18n.locale()`.

- `VitralLocale` se importa del core `@vitral/patterns/i18n` para no duplicar el tipo.
- Las secciones largas (guías) se modelan como estructuras con títulos, párrafos y snippets; ambos idiomas deben compartir exactamente la misma forma. Un spec recursivo falla si falta una clave, sobra una sección o hay un string vacío.
- Los textos de escenarios de fixtures usan el tipo `FixtureText` (`es`/`en`) y se elige el campo según el locale activo.
- Los snippets de código son iguales en ambos idiomas salvo comentarios opcionales; se guardan en el contenido para que copiar sea directo.

Alternativa descartada: cargar todo el contenido con `ngx-translate` o en los diccionarios de la librería. Acoplaría el sitio a una dependencia opcional y mezclaría textos de producto con claves `vitral.*`; además, el contenido largo no pertenece al bundle publicado.

### 3. Registro de patterns inyectable y ficha genérica

Se define un contrato en `projects/showcase/src/app/docs/pattern-doc.model.ts`:

```ts
interface PatternDoc {
  id: string; // slug kebab-case único
  title: LocalizedText;
  description: LocalizedText;
  scenarios: readonly VitralScenarioCollection<unknown>;
  controls: readonly PlaygroundControl[];
  preview: Type<PatternPreview>;
  snippets: readonly CodeSnippet[];
}

interface PlaygroundControl {
  key: string;
  label: LocalizedText;
  type: 'boolean' | 'text' | 'select';
  defaultValue: boolean | string;
  options?: readonly { value: string; label: LocalizedText }[];
}

interface PatternPreview {
  // Componente host que recibe scenario y controls por inputs/signals
}
```

El registro se provee con un `InjectionToken<readonly PatternDoc[]>` (`VITRAL_PATTERN_DOCS`) cuyo valor por defecto es `[]` hasta extraer patterns. Cada pattern futuro agregará su `PatternDoc`, su colección de fixtures y un pequeño componente host de preview que conecta `scenario` y `controls` con las entradas reales del pattern; esto evita que el playground conozca APIs específicas y permite escenarios donde el pattern necesita `ngModel`/FormControl.

El catálogo lista las entradas del registro y muestra un empty state si está vacío. La ficha resuelve `:id` contra el registro; si no existe muestra el mismo componente 404. Los tests sobrescriben el token con un `PatternDoc` de ejemplo para verificar catálogo, detalle, 404, controles y snippets sin depender de patterns reales.

### 4. Playground reutilizable conectado a fixtures

`PlaygroundComponent` es un componente de showcase (no se publica) que recibe `scenarios`, `controls`, `preview` y el idioma actual, y muestra:

- selector de escenario con el título localizado de cada `VitralScenario` (y su descripción);
- controles generados desde el esquema (`checkbox`/switch para boolean, input para text, select para select), con labels accesibles y valores por defecto;
- preview en vivo mediante `NgComponentOutlet` con inputs `scenario` y `controls` actualizados por signals;
- etiqueta/contador de datos del escenario cuando aplique (por ejemplo cantidad de ítems) sin lógica específica de un pattern.

El laboratorio (`/laboratorio`) usa `demoScenarios` de `@vitral/fixtures` y un host de preview de plataforma que renderiza los estados con components de foundation, textos bilingües y el escenario seleccionado; sirve como ejemplo vivo del contrato. Las fichas reales reutilizarán el mismo componente. Los escenarios se importan de `@vitral/fixtures`, sin copias locales ni HTTP; los controles no ejecutan red y el cambio se refleja en la misma interacción.

Para el selector de escenarios, los títulos/descripciones vienen del `FixtureText` del escenario y se eligen por locale; no se traducen los datos del payload (nombres sintéticos).

### 5. Snippets copiables y guías de instalación

`CodeBlockComponent` recibe un `CodeSnippet` (`id`, `language`, `code`, `title?`) y muestra `<pre><code>` con texto escapado por Angular (sin `innerHTML`). El botón de copiar:

- usa `navigator.clipboard.writeText(code)` cuando existe;
- maneja éxito y rechazo con una señal de estado (`idle | copied | error`) y una región `aria-live="polite"` con el mensaje localizado;
- si `navigator.clipboard` no existe o falla, muestra un aviso accesible y deja el bloque de código seleccionable para copia manual, sin lanzar excepción;
- tiene nombre accesible localizado y estado deshabilitado mientras la promesa está pendiente.

Las guías se redactan en el contenido del showcase con ejemplos que reflejan el estado real: instalación de `@vitral/patterns` y peers de UI, importación de `@vitral/patterns/styles.css`, `provideVitralI18n` con `VitralI18nService.t()`, overrides/testing y puente `provideVitralI18nWithNgxTranslate` con `provideTranslateService`. Los snippets se revisan contra exports/commands existentes; un test verifica que los ejemplos clave contienen los módulos esperados y la documentación no promete APIs inexistentes. No se agrega syntax highlighter: se estiliza con tokens del tema y fuente monoespaciada del sistema.

### 6. Tema, estilos y accesibilidad

El sitio consume el preset Tailwind 3.4 y los tokens `--vitral-*` de foundation definidos en `add-foundation-layer` (misma fuente que el CSS publicado y Storybook). El `ThemeService` del showcase alterna la clase `.dark` en `document.documentElement`; el botón expone `aria-pressed` y nombre localizado. Los estilos de página usan clases semánticas (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `ring-ring`) y clases Tailwind estáticas, sin colores hardcodeados ni `@apply` problemático en componentes.

Accesibilidad y responsive:

- landmarks (`header`, `nav`, `main`, `footer`), skip link visible al foco, `:focus-visible` con token `ring`;
- foco al `<main>` o al título al cambiar de ruta;
- layout fluido con `max-w`, grids que colapsan a una columna y controles que envuelven en 360px;
- `prefers-reduced-motion` respetado si se agregan transiciones;
- textos e iconos con contraste verificado por los tokens de foundation (los mismos que valida axe en Storybook).

No se persiste el tema ni el locale en v1 para mantener el comportamiento determinista en tests y builds; se puede agregar más adelante sin cambiar la API de contenido.

### 7. Pruebas y documentación

Specs de Karma/Jasmine del showcase:

- paridad recursiva de contenido `es`/`en` y cambio de locale con `lang`/título;
- rutas y shell: navegación, skip link/landmarks, 404, control de tema (`aria-pressed`, clase `.dark`);
- registro con token sobrescrito: catálogo, ficha, 404, validación de ids;
- playground: cambio de escenario desde fixtures y cambio de control actualiza preview;
- `CodeBlock`: copia exitosa con clipboard mock, rechazo y API ausente con `aria-live` y sin excepción.

Documentación: `projects/showcase/README.md` y README raíz con rutas, comandos `yarn start`/`yarn build:showcase`, cómo agregar un `PatternDoc`/escenarios al extraer un pattern, fallback de SPA para hosting y aclaración de que el contenido largo vive en showcase.

## Risks / Trade-offs

- [Registro vacío hasta extraer patterns] → El catálogo tiene empty state y el contrato se prueba con un `PatternDoc` de ejemplo; el primer pattern real poblará el registro sin cambiar el playground.
- [Sitio SPA sin SSR puede tener SEO limitado] → Es documentación técnica de v1; se prioriza simplicidad y build estático. SSR/prerender queda como evolución si aparece requisito de SEO.
- [Contenido bilingüe duplicado en dos estructuras] → Un test de paridad recursivo y tipos `SiteContent` obligan a mantener la misma forma en `es` y `en`.
- [Snippets que se desactualicen respecto de la API] → Se revisan en tareas y specs contra exports/commands; los cambios de API de la librería actualizarán las guías en su propio change.
- [Copia de código en navegadores sin Clipboard API] → Fallback accesible con código seleccionable y aviso; no se usa `execCommand` deprecado.
- [Preferencias no persistidas] → Aceptable en v1; defaults deterministas y posibilidad de agregar persistencia sin romper API.
- [Duplicación de tokens/estilos con la librería] → Showcase usa el mismo preset/fuente de tokens que foundation y Storybook; no redefine variables ni colores.

## Migration Plan

Se reemplaza la home placeholder y la sección temporal de foundation por el shell, rutas y contenido reales; se actualizan los specs de home/app. No hay consumidores externos ni datos persistidos. Rollback: restaurar la home placeholder y la configuración anterior de estilos/rutas; no afecta a la librería publicada ni a Storybook.

## Open Questions

Ninguna bloqueante. La decisión de hospedaje y el fallback exacto de rewrite para deep links se documentarán en el pipeline de release/hosting cuando exista destino; el build estático ya queda listo. La estructura definitiva de secciones de la guía podrá ajustarse al extraer `multi-select` sin cambiar el contrato de contenido ni el registro.
