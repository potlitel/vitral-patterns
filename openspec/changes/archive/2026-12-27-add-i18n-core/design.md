# Design

## Context

Ver `proposal.md` para la motivación. El workspace ya tiene el bootstrap aprobado y archivado (`platform/workspace`), con `projects/patterns` y `projects/showcase` compilando en Angular 20 estricto. El backoffice de Agrimpex usa `ngx-translate` (`@ngx-translate/core` v16 en la referencia de solo lectura), pero la librería no puede depender de las claves `TEXT.*` ni del pipe de esa aplicación. El primer pattern a extraer después de los Meta será `multi-select`, que necesita textos para placeholder, búsqueda, selección y estado vacío.

Restricciones: la v1 se ata a Angular 20+, Spartan, Tailwind y ng-icons; la librería debe poder instalarse sin GraphQL ni código de aplicación; el backoffice no se modifica; la publicación npm queda condicionada a revisión legal y al scope `@vitral`.

## Goals / Non-Goals

**Goals:**

- Tener un core de traducción pequeño, sin dependencias de runtime externas aparte de Angular, con locale reactivo y diccionarios `es`/`en`.
- Permitir que cualquier consumidor sobrescriba textos sin mutar defaults y que los tests puedan fijar idioma y sobrescrituras de forma simple.
- Ofrecer integración opcional con `ngx-translate` sin contaminar el core ni obligar a instalar ngx-translate a quien no lo use.
- Dejar una convención de claves y tests que obligue a mantener paridad `es`/`en` cuando se agreguen patterns.

**Non-Goals:**

- No implementar pluralización ICU, formatos de número/fecha ni dirección RTL en v1.
- No soportar locales distintos de `es`/`en` en v1 ni integrarse con `@angular/localize`.
- No traducir el contenido largo del docs site ni extraer patterns en este change.
- No definir el mecanismo de carga remota de traducciones: los diccionarios viven en el bundle y el consumidor puede integrar su propio loader mediante el puente.

## Decisions

### 1. Dos secondary entry points planos

Se crean `@vitral/patterns/i18n` y `@vitral/patterns/ngx-translate` como entry points secundarios hermanos de `projects/patterns`, cada uno con su `ng-package.json` y `public-api.ts`. El nombre plano del puente evita depender de entry points anidados en ng-packagr y hace obvio que es opcional.

`@vitral/patterns/i18n` importa solo Angular (`core`). `@vitral/patterns/ngx-translate` importa el core y `@ngx-translate/core`. El `package.json` de `projects/patterns` declara `@ngx-translate/core` como peer dependency opcional (`peerDependenciesMeta`), y el build no debe incluir ngx-translate en el bundle del core.

Alternativa descartada: un único entry point con un provider que importe ngx-translate; obligaría a instalar la dependencia o a usar imports dinámicos no deseados en una librería Angular.

### 2. Modelo de diccionarios plano y namespaced

Los diccionarios por defecto son objetos planos `Record<string, string>` con claves completas `vitral.<namespace>.<clave>`. El namespace inicial será `vitral.common.*` (por ejemplo loading, clear, close, search, noResults); cada pattern agregará su namespace al extraerse. Se exporta un tipo de unión de claves por defecto para autocompletado, pero las sobrescrituras aceptan claves adicionales para que el consumidor pueda extender textos.

La resolución es directa por clave completa, sin anidar objetos en runtime. El formato plano simplifica merge, lookup, interpolación y tests de paridad; el puente convierte las claves con puntos a objeto anidado solo al registrarlas en ngx-translate.

Los diccionarios se organizan en módulos por namespace y se combinan en un único objeto congelado en tiempo de compilación. Un test recorre ambos locales y falla si aparece una clave faltante, un valor vacío o un prefijo distinto de `vitral.`.

### 3. API del core y reactividad por signals

API pública prevista en `@vitral/patterns/i18n`:

- `provideVitralI18n(config?: VitralI18nConfig): Provider[]`, con `defaultLocale` (por defecto `es`), `fallbackLocale` (por defecto `en`) y `overrides?: Partial<Record<VitralLocale, VitralDictionary>>`.
- `VitralI18nService` inyectable con `locale: Signal<VitralLocale>`, `t(key: string, params?: Record<string, string | number>): string` y `setLocale(locale: VitralLocale): void`.
- `provideVitralI18nTesting(config?: { locale?: VitralLocale; overrides?: ... }): Provider[]` para TestBed.
- Tipos `VitralLocale` (`'es' | 'en'`), `VitralDictionary`, `VitralI18nConfig` y `VitralTranslationKey`.

`t()` lee la señal `locale`; cuando se invoca desde una plantilla Angular, el consumo de la señal registra la dependencia reactiva y el componente se actualiza al cambiar de idioma sin recargar. Se evita un pipe impuro; los patterns llaman `i18n.t('clave')` o lo exponen como propiedad del componente. El estado de override se resuelve en el proveedor creando una copia nueva por inyector; nunca se mutan los objetos por defecto.

Fallback: se busca primero en el locale activo, luego en `fallbackLocale` y, si no existe, se devuelve la clave solicitada. La interpolación reemplaza `{{param}}` con `String(valor)`; los marcadores sin parámetro se conservan tal cual para que no desaparezcan ante un error de llamada.

### 4. Manejo de testing

`provideVitralI18nTesting` reutiliza `provideVitralI18n` con valores de test, sin un módulo separado ni un servicio mock frágil. Los tests de cada pattern podrán fijar `es` o `en` y aportar solo las claves que necesiten sin duplicar diccionarios completos. Se exporta desde el mismo entry point `i18n`; al ser tree-shakeable (`sideEffects: false`) no afecta al bundle de producción si no se usa.

### 5. Puente ngx-translate con adapter de locale

La dependencia de ngx-translate se concentra en `@vitral/patterns/ngx-translate`: `provideVitralI18nWithNgxTranslate(config?)` configura el core de Vitral y registra mediante `TranslateService.setTranslation` los diccionarios resultantes (defaults + overrides) para `es` y `en`, convertidos a objeto anidado.

El puente usa el idioma activo de ngx-translate como fuente: lee el idioma actual al iniciar y se suscribe a `onLangChange` para actualizar el locale de Vitral; si el idioma activo no es `es`/`en`, Vitral usa el `fallbackLocale` configurado. Para que un cambio hecho desde Vitral también se refleje en ngx-translate, el core expone un token interna y opcional `VITRAL_I18N_LOCALE_WRITER`; el puente provee una implementación que llama a `TranslateService.use(locale)` y el cambio vuelve por `onLangChange`, evitando dos fuentes de verdad y bucles.

Se soporta `@ngx-translate/core` `>=16 <18` usando solo APIs estables (`setTranslation`, `getCurrentLang`/`onLangChange`, `use`). El puente no configura loaders, `HttpClient` ni el idioma inicial de la aplicación: documenta que la app consumidora debe tener su `provideTranslateService` configurado. Las claves `vitral.*` en ngx-translate son propiedad de Vitral; si el consumidor necesita cambiar textos, usa las sobrescrituras del puente/core.

Alternativa descartada: hacer que el core traduzca consultando ngx-translate directamente; habría acoplado el core a ngx y roto el uso standalone. También se descarta proveer un adapter de storage/loader en v1.

### 6. Convención de claves y evolución

- Todos los textos visibles de patterns usan claves `vitral.<pattern>.<clave>`; los textos transversales usan `vitral.common.<clave>`.
- Cuando se extrae un pattern, su change agrega las claves a ambos diccionarios y a la unión de tipos; el test de paridad y un test de cobertura de claves de plantilla (o revisión de pares) detectan faltantes.
- Las claves no se reutilizan para textos con significado distinto; se prefiere agregar una clave nueva antes que cambiar el texto de una existente.
- El contenido largo y bilingüe del docs site vivirá en el registro de docs del showcase, no en los diccionarios de la librería; el shell del showcase podrá usar overrides propios.

### 7. Documentación y ejemplos

Se documenta en `projects/patterns/README.md` y en el README raíz: instalación mínima (Angular), ejemplo de provider, llamada a `t`, override, interpolación, helper de testing y puente con ngx-translate. El ejemplo de uso del puente mostrará `provideTranslateService` + `provideVitralI18nWithNgxTranslate`, sin sugerir que la librería configura la app.

## Risks / Trade-offs

- [Alcance de idiomas limitado a `es`/`en`] → Es suficiente para v1 y docs bilingües; la API queda tipada y ampliar locales será un cambio acotado cuando aparezca necesidad real.
- [Interpolación simple sin ICU] → Los patterns solo necesitan marcadores simples; si un pattern requiere pluralización se resolverá con claves explícitas o se evaluará una extensión en otro change.
- [API de ngx-translate cambia entre versiones] → El puente usa solo APIs estables y se declara rango `>=16 <18`; tests con la versión instalada y verificación del peer opcional en el build detectan incompatibilidades.
- [Claves duplicadas o faltantes al crecer los patterns] → Test de paridad `es`/`en` en CI local y convención de namespace por pattern; el change de cada pattern actualiza ambos diccionarios.
- [Confusión entre claves de app y claves de librería] → Namespace obligatorio `vitral.*`; el puente documenta que esas claves son propiedad de Vitral y las sobrescrituras se hacen por configuración.
- [Dependencia opcional mal empaquetada] → `peerDependenciesMeta` marca ngx como opcional, el core no importa el puente y el smoke test del entry point `i18n` se ejecuta sin importar ngx.

## Migration Plan

No hay consumidores existentes de la librería. Se agregan entry points nuevos sin romper el export placeholder actual de `@vitral/patterns`. Al extraer `multi-select` y los siguientes patterns, se reemplazan las claves `TEXT.*` y el pipe de ngx-translate del código de referencia por el core de Vitral; las apps que ya usan ngx-translate podrán activar el puente para conservar su selector de idioma. Rollback: eliminar los entry points `i18n` y `ngx-translate`, su provider y sus tests; no hay datos persistidos ni migraciones.

## Open Questions

Ninguna bloqueante. La compatibilidad exacta del puente con versiones futuras de ngx-translate se validará con tests al implementar; el rango de peer se ajustará si alguna API cambia.
