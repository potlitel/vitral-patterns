# Design

## Context

Ver `proposal.md` para la motivación. El bootstrap dejó Tailwind 3.4 configurado en `tailwind.config.js` y una story smoke que compila con Storybook 10 y Angular 20. El backoffice de Agrimpex (solo referencia de lectura) usa Tailwind 3.4, `@spartan-ng/brain` y piezas helm copiadas en `libs/ui`, además de `@ng-icons/core`/`@ng-icons/lucide` y `@angular/cdk`. La documentación actual de Spartan apunta a Tailwind 4 y CLI propio, pero la v1 de Vitral se ata a extracción literal del stack existente y a Tailwind 3.4; migrar de base en este change rompería esa estrategia y sumaría riesgo.

Los primeros patterns a extraer son `multi-select`, `filter-pills`, `file-dropzone` y `paginator`. Usan clases semánticas como `bg-background`, `text-muted-foreground`, `border-primary`, iconos Lucide y controles nativos; `multi-select` además usa un estilo con `@apply w-full` que habrá que adaptar al pipeline de la librería. Foundation debe resolver el lenguaje visual y el aislamiento antes de tocar esos componentes.

## Goals / Non-Goals

**Goals:**

- Tener una única frontera (`@vitral/patterns/foundation`) donde vivan Spartan, ng-icons, CDK y helpers de clases.
- Definir tokens semánticos estables, tematizables por CSS variables y compatibles con los nombres de clases de Tailwind usados en los componentes de referencia.
- Distribuir estilos autocontenidos para consumidores, sin exigirles Tailwind ni compartir su pipeline de build.
- Proveer wrappers iniciales de botón e icono con API propia, accesibles y cubiertos por tests.
- Dejar reglas de lint y documentación para que los patterns que se extraigan respeten la frontera.

**Non-Goals:**

- No construir una paleta pública de primitivas ni documentar foundation como producto para consumidores; es una capa técnica al servicio de los patterns.
- No extraer `multi-select` ni otros patterns en este change.
- No migrar a Tailwind 4, al CLI nuevo de Spartan, a Angular 21 ni a Storybook Vite.
- No definir todavía wrappers de overlay/dialog/form que no necesiten los primeros patterns; se agregan cuando un pattern los requiera.
- No resolver el theming persistente del consumidor final ni el diseño visual definitivo del showcase/docs site.

## Decisions

### 1. Entry point técnico `@vitral/patterns/foundation`

Se crea `projects/patterns/foundation` como secondary entry point con `ng-package.json` propio y alias `@vitral/patterns/foundation`. Los patterns importan desde ahí wrappers, directivas y utilidades; foundation puede importar Angular, Spartan, ng-icons, CDK y helpers puros. El entry point se mantiene fuera del catálogo público de patterns y se documenta como capa interna/inestable: los consumidores usan patterns, no foundation; la única parte pensada para consumo directo es el CSS publicado.

Alternativa descartada: una librería separada `libs/foundation`; complicaría el empaquetado publicado (tendría que bundlearse en cada entry point de pattern) y el versionado. El secondary entry point mantiene el código dentro del paquete `@vitral/patterns` y permite reemplazar su implementación sin cambiar la API de los patterns.

### 2. Stack de UI fijado y compatible con el backoffice

Para v1 se fijan versiones compatibles con Angular 20 y Tailwind 3.4:

- `@spartan-ng/brain` y piezas mínimas de estilo/helm adaptadas e incorporadas dentro de foundation, con atribución MIT; no se ejecuta el CLI de Spartan ni se instala su preset Tailwind 4.
- `@ng-icons/core` y `@ng-icons/lucide` para iconos, encapsulados por `VitralIcon`.
- `@angular/cdk` queda disponible para los patterns que lo necesiten (por ejemplo overlays), siempre detrás de foundation.
- `clsx` y `tailwind-merge` para combinar clases; si se usa `class-variance-authority`, queda encapsulada en foundation. Se prefieren helpers mínimos propios antes que sumar dependencias sin necesidad.

Las dependencias de UI requeridas en runtime se declaran como `peerDependencies` en `projects/patterns/package.json` con rangos compatibles con Angular 20 (por ejemplo CDK `^20`, ng-icons `^31.4`, Spartan en la versión alpha fijada y validada en el workspace). Las utilidades puras (`tslib`, `clsx`, `tailwind-merge`, etc.) van como `dependencies` si foundation las importa. Tailwind no es dependencia de runtime: solo se usa en desarrollo/build para generar el CSS.

Alternativa descartada: instalar el Spartan CLI y su preset Tailwind 4; cambiaría el stack base del bootstrap y obligaría a reescribir estilos extraídos con `@apply`/tokens de Tailwind 3.4.

### 3. Tokens semánticos con prefijo propio

Los tokens se definen como variables CSS con prefijo `--vitral-*` en un archivo fuente compartido (`projects/patterns/styles/tokens.css` o equivalente) y valores en canales HSL para conservar modificadores de opacidad de Tailwind (`bg-primary/90`). Conjunto inicial:

- Superficies/texto: `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`.
- Marca/estado: `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `destructive`, `destructive-foreground`.
- Bordes/foco: `border`, `input`, `ring`.
- Forma: `radius`, `font-sans`.

El preset Tailwind compartido (`tailwind.preset.js`) mapea las claves semánticas (`background`, `primary`, `muted`, `border`, etc.) a `hsl(var(--vitral-*))`, de modo que las plantillas conservan los nombres de clases de los componentes de referencia (`bg-background`, `text-muted-foreground`, `border-primary`) mientras las variables quedan aisladas de las de la aplicación consumidora. El tema oscuro se activa con la clase `.dark` en el elemento raíz (`darkMode: 'selector'`), coherente con Tailwind 3.4 y con el backoffice; los valores por defecto viven en `:root` y se sobrescriben en `.dark`.

Los consumidores pueden redefinir `--vitral-*` en un contenedor o en `:root` sin tocar el CSS compilado. Se documenta la tabla de tokens y que el prefijo evita colisiones con variables de la app.

### 4. Distribución de estilos: CSS precompilado autocontenido

Se decide publicar `@vitral/patterns/styles.css` (archivo en la raíz de `dist/patterns`) generado en el build con Tailwind 3.4:

- Incluye los tokens claros/oscuros y solo las utilidades usadas por las plantillas/TS de `projects/patterns`.
- No incluye `@tailwind base` (preflight) para no resetear la app consumidora; solo tokens y utilidades (y eventuales componentes propios si hicieran falta).
- Se compila con Tailwind CLI después de `ng build patterns` (o dentro del script `build:patterns`) y se copia al paquete; el `package.json` publicado expone `./styles.css`.
- En el workspace, showcase y Storybook usan el mismo preset y archivo de tokens con su propio Tailwind, para que el desarrollo y el CSS publicado no diverjan; el consumidor externo no necesita Tailwind ni agregar la librería a su `content`.

Reglas de autoría para que el CSS generado sea completo: usar clases estáticas completas en plantillas (sin concatenar strings dinámicamente), evitar `@apply` en estilos de componente (ng-packagr no procesa Tailwind en styles de componente de forma confiable) y agregar clases nuevas solo cuando se agreguen plantillas. Esto implica adaptar el `@apply w-full` de `multi-select` al extraerlo, moviendo la clase `w-full` a la plantilla.

Alternativa descartada: publicar un preset Tailwind y pedir al consumidor que compile las clases escaneando `node_modules`. Agrega fricción y errores de configuración (contenido no escaneado, versiones TW3/TW4, colisiones) y contradice la idea de librería lista para usar; si más adelante se quiere exponer el preset como extra, se puede hacer sin romper el CSS actual. Riesgo aceptado: las utilidades globales como `.bg-primary` podrían colisionar con una app que defina su propio `primary` en Tailwind; la variable prefijada evita colisión de tokens y el orden de importación se documenta; una futura encapsulación con prefijo de clases se resolverá en foundation.

### 5. Wrappers iniciales: botón e icono

- `VitralButton` (`vitral-button`): componente standalone que renderiza un `<button>` nativo con `type` (`button` por defecto), variantes semánticas (default, secondary, outline, ghost, destructive, link), tamaños (sm, default, lg, icon), `disabled` y `loading`; bloquea clicks y aplica estado visual cuando está deshabilitado/cargando, proyecta contenido y muestra un icono de carga. No importa i18n: si necesita texto de carga, lo recibe como input ya traducido por el pattern o simplemente muestra el spinner. Expone sus propias uniones de tipos (`VitralButtonVariant`, `VitralButtonSize`).
- `VitralIcon` (`vitral-icon`): componente standalone con un registro curado de iconos Lucide (inicialmente los necesarios para `multi-select`, `filter-pills` y el spinner de botón: check, chevrons, x, search, loader, etc.), `name` tipado, `size`, clase opcional y `label` opcional. Sin `label` se renderiza `aria-hidden="true"`; con `label` expone `role="img"` y `aria-label`. Los patterns no importan nombres de Lucide ni `ng-icons`; cuando un pattern necesite un icono nuevo, su change agrega el mapeo en foundation (cambio pequeño y explícito).

La implementación de foundation puede tomar como base las variantes/estilos de Spartan helm (MIT) compatibles con Tailwind 3.4, pero adaptada a tokens `--vitral-*` y API propia. El código fuente de cada wrapper y su mapeo de clases queda en foundation; las pruebas verifican variantes, tamaños, estados, atributos ARIA y proyección.

### 6. Lint y contrato de arquitectura

Se agrega una regla de ESLint `no-restricted-imports` para archivos de `projects/patterns` fuera de `projects/patterns/foundation` (y fuera de stories) que prohíbe `@spartan-ng/*`, `@ng-icons/*` y `@angular/cdk*`; también se prohíbe `@ngx-translate/*` fuera de los puntos permitidos por el change de i18n. La verificación se hace con tests de build y con una prueba negativa temporal en la tarea de implementación. Los tipos públicos de foundation se revisan en las declaraciones generadas para evitar que se filtren tipos externos.

### 7. Prueba concreta en showcase y Storybook

Se actualizan `tailwind.config.js`, `projects/showcase/src/styles.scss` y la configuración de Storybook para usar el preset/tokens compartidos. Se agrega una sección temporal en la home del showcase con un `vitral-button`, un `vitral-icon` y un control de tema claro/oscuro que agrega/quita `.dark` en el elemento raíz; se cubre con un spec de showcase que verifica el cambio de clases/atributos. Storybook build debe seguir verde y consumir los mismos tokens; la historia de laboratorio completa llega en `add-storybook-lab`. La sección temporal se reemplaza cuando `add-showcase-docs` construya el sitio real.

## Risks / Trade-offs

- [Desalineación con el Spartan actual basado en Tailwind 4] → Se fija la línea compatible con Tailwind 3.4/Angular 20 y se aísla en foundation; migrar más adelante es un cambio concentrado en esta capa, no en cada pattern.
- [Versiones alpha de Spartan] → Fijar versión validada en workspace y declarar peer compatible; los tests y el build de los patterns detectan incompatibilidades; no exponer tipos de Spartan en la API.
- [Colisiones globales de utilidades CSS precompiladas] → Tokens prefijados `--vitral-*`, documentación del orden de importación y aislamiento en foundation; si aparece colisión real, evaluar prefijo de clases o encapsulado en un change de foundation.
- [Clases Tailwind no detectadas por contenido dinámico] → Regla de clases estáticas completas y revisión de CSS generado en build/tests; evitar `@apply` en componentes de la librería.
- [Tamaño del CSS y del bundle] → El CSS incluye solo clases usadas por la librería y no preflight; el paquete sigue `sideEffects: false`; revisar tamaño en el pipeline de release.
- [Licencias/atribución de piezas adaptadas de Spartan/Lucide] → Registrar avisos de terceros desde este change y confirmar licencia final antes de publicar.
- [Dependencias peer obligatorias para el consumidor] → Documentar instalación de peers de UI en v1; el desacople futuro buscará reducirlos o reemplazarlos detrás de foundation.

## Migration Plan

No hay consumidores publicados. Se agregan tokens, entrada foundation y CSS sin romper el export placeholder ni las stories existentes del bootstrap. El showcase cambia su configuración de estilos a la fuente compartida y suma la sección temporal de smoke. Al extraer patterns, cada uno migrará sus imports de UI y clases a foundation y tokens semánticos. Rollback: retirar el entry point foundation, los tokens/preset/CSS y restaurar la configuración de estilos del bootstrap; no hay datos persistidos.

## Open Questions

Ninguna bloqueante. La versión exacta de Spartan y utilidades se fijará al implementar y validar el build con Angular 20; si el rango compatible no satisface el primer pattern, se ajustará el peer dentro de este mismo change.
