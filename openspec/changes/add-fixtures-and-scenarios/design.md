# Design

## Context

Ver `proposal.md` para la motivación. El bootstrap creó `libs/fixtures` como librería Angular CLI con `ng-packagr` y el alias `@vitral/fixtures`, pero su API es solo `FIXTURES_PLACEHOLDER`. La home de showcase y la story smoke de Storybook lo importan únicamente para demostrar que el alias compila. Los cambios siguientes (`add-storybook-lab` y `add-showcase-docs`) necesitan una fuente común de escenarios para el selector de playground y las historias.

Restricciones: los datos no pueden provenir de APIs reales ni contener nombres de clientes o PII; la librería publicable no debe depender de fixtures; las herramientas y artefactos OpenSpec se escriben en español; la publicación npm de `@vitral/patterns` sigue condicionada a revisión legal.

## Goals / Non-Goals

**Goals:**

- Tener un contrato pequeño y tipado que permita a Storybook y showcase enumerar escenarios, mostrar títulos bilingües y obtener payloads listos para renderizar.
- Generar datos reproducibles sin red, faker ni aleatoriedad no controlada, con escenarios inmutables para evitar deriva entre consumidores.
- Proveer una colección demo inicial que ejercite los estados estándar y sirva de ejemplo de convención para los patterns futuros.
- Dejar claro que fixtures es infraestructura interna de desarrollo, no parte del paquete publicado.

**Non-Goals:**

- No definir todavía escenarios específicos de `multi-select`, `filter-pills`, `file-dropzone` o `paginator`; cada pattern los agregará al extraerse.
- No simular respuestas de red, interceptores HTTP, GraphQL mocks ni servidores ficticios.
- No usar una librería externa de generación de datos como Faker.
- No construir la UI de selección de escenarios ni el playground; eso corresponde a Storybook lab y showcase docs.

## Decisions

### 1. Un único entry point `@vitral/fixtures`

La librería mantiene un solo entry point público y organiza el código en carpetas internas (`src/lib/contracts`, `src/lib/factories`, `src/lib/scenarios`). La API pública exporta tipos, factories y colecciones. No se crean secondary entry points todavía para evitar sobreingeniería de build; `sideEffects: false` y exports nombrados permiten tree-shaking. Cuando el número de escenarios crezca mucho se podrán evaluar subpaths, sin romper la API actual.

### 2. Contrato tipado de escenario

```ts
export interface FixtureText {
  es: string;
  en: string;
}

export interface VitralScenario<TData> {
  readonly id: string;
  readonly title: FixtureText;
  readonly description: FixtureText;
  readonly data: TData;
}

export type VitralScenarioCollection<TData> =
  readonly VitralScenario<TData>[];
```

- `id`: slug kebab-case estable; los ids estándar son `basic`, `empty`, `loading`, `error` y `many-items`, y se permite un id adicional cuando el pattern lo necesite.
- `title` y `description`: siempre bilingües `es`/`en` para que el selector de Storybook/showcase no traduzca datos a mano. El tipo `FixtureText` es propio de fixtures (no importa el i18n de la librería) para mantener independencia; el consumidor elige el campo según su locale.
- `data`: payload tipado por pattern. Para los estados sin datos (`loading`, `error`), el payload modela el estado de la UI además de la colección de ítems.

Los textos de UI que use el consumidor (por ejemplo “Sin resultados”) siguen viniendo de i18n; los fixtures solo describen datos y metadatos de escenarios.

### 3. Convención de escenarios y colección demo inicial

Cada pattern futuro exportará una colección propia (por ejemplo `multiSelectScenarios`) con los estados que apliquen. Para validar el sistema antes de extraer patterns se crea una colección demo con un modelo genérico:

- `DemoItem`: `{ id: string; name: string; category: string; status: 'active' | 'inactive' | 'pending' }`.
- `DemoScenarioData`: `{ state: 'ready' | 'loading' | 'error'; items: readonly DemoItem[] }`.
- `demoScenarios`: `basic` (ready, 6 ítems), `empty` (ready, 0 ítems), `loading` (loading, 0 ítems), `error` (error, 0 ítems) y `many-items` (ready, 50 ítems).
- Todos los títulos/descripciones tienen versión `es` e `en`; los datos usan nombres genéricos (`Elemento 01`, `Categoría A`, etc.) sin PII ni marcas reales.

El modelo demo es explícitamente de plataforma/ejemplo; no se presenta como API de un pattern ni se exporta desde `@vitral/patterns`. Cuando existan patterns reales, la demo se conserva para el docs interno o se retira si deja de ser útil, sin afectar la API de la librería publicable.

### 4. Factories deterministas y congelamiento profundo

- Se implementa un PRNG sembrado interno y pequeño (por ejemplo mulberry32) para generar ítems; no se usa `Math.random`, `Date.now`, `crypto.randomUUID` sin semilla ni fakers externos.
- Las factories públicas reciben semilla y cantidad con valores por defecto fijos: `createDemoItems({ seed, count })`. La misma entrada produce exactamente los mismos ids y valores; los ids se generan con índice y prefijo estable (`demo-001`…), no con aleatoriedad.
- Las factories devuelven arreglos nuevos (mutables por el consumidor) para que pueda adaptarlos; las colecciones de escenarios se construyen con esas factories y luego se congelan en profundidad (`deepFreeze`) antes de exportarse. Así un consumidor que intente mutar `demoScenarios` no contamina a otro consumidor ni a otra lectura.
- Los tipos de escenario usan propiedades `readonly` para que TypeScript ayude a evitar mutaciones. En modo estricto, intentar mutar un objeto congelado lanza error; el test de aislamiento verifica que una lectura posterior mantiene el valor original.

Alternativa descartada: exportar funciones que devuelvan copias en cada import. Congelar las colecciones hace explícita la inmutabilidad y evita copias profundas repetidas en cada render; si un consumidor necesita mutar datos, las factories ya devuelven copias frescas.

### 5. Datos sintéticos y sin red

Los fixtures no importan `@angular/common/http`, GraphQL, `faker` ni librerías de red; el paquete solo usa TypeScript/tslib y Angular como peer de build. Los nombres y textos son inventados; si en el futuro se agregan correos o dominios se usarán dominios reservados (`.test`, `.example`) y nunca datos reales. Las fechas se representarán como constantes ISO fijas si algún pattern las necesita, nunca con `new Date()` sin argumento.

### 6. Integración temprana en showcase y Storybook

Para que el contrato no quede sin consumidores reales:

- La home de `projects/showcase` reemplaza el uso de `FIXTURES_PLACEHOLDER` por la colección `demoScenarios`: muestra la cantidad de escenarios y los títulos en `es` o un resumen simple, conservando el placeholder de patterns hasta que exista el primer pattern.
- La story smoke de `projects/patterns/src/lib/smoke.stories.ts` usa un escenario demo (título y cantidad de ítems) en lugar del placeholder; Storybook lab reemplazará esa story por una historia completa con i18n/foundation.
- Los tests de showcase ajustan la aserción al nuevo contenido; se mantiene el build de fixtures, showcase y Storybook verde.

### 7. Aislamiento del paquete publicado

`libs/fixtures/package.json` se marca con `"private": true` y su descripción deja claro que es uso interno. `@vitral/patterns` no declara `@vitral/fixtures` en dependencies/peerDependencies y el código publicado (excluyendo `*.stories.ts` y `*.spec.ts`) no lo importa. Si un scenario de pattern necesita el tipo de su payload, podrá usar `import type` desde la API pública de `@vitral/patterns` (dirección permitida fixtures → types de patterns) sin que el runtime publicado dependa de fixtures; los tests de cada pattern validarán la compatibilidad. La validación de `dist/patterns` en release confirmará que fixtures no aparece en el paquete.

## Risks / Trade-offs

- [Escenarios que se desalinean con la API del pattern al extraerlo] → Cada extracción agrega sus escenarios y usa `satisfies`/tipos públicos para que el compilador detecte incompatibilidades; la colección demo no se acopla a patterns.
- [Datos congelados y tests que quieren modificarlos] → Las factories devuelven datos frescos; los tests que necesiten mutar deben clonar o usar factory, no mutar la colección.
- [Crecimiento del paquete fixtures con datos pesados] → Es Librería privada de desarrollo, no se publica; los escenarios `many-items` usan generación por factory y tamaños acotados (50 ítems) para mantener builds y tests rápidos.
- [Confusión con datos reales o de clientes] → Pool de nombres genéricos, sin PII, dominios reservados si aparecen y revisión en tareas; el paquete no tiene acceso a red.
- [Dependencia circular patterns ↔ fixtures] → Regla explícita: patterns publicados nunca importan fixtures; fixtures solo puede importar tipos públicos de patterns; verificado por búsqueda en integración y por el hecho de que fixtures se marca privado y no se incluye en `dist/patterns`.

## Migration Plan

Se elimina el placeholder `FIXTURES_PLACEHOLDER` de la API de fixtures y se actualizan los dos consumidores internos existentes (home de showcase y story smoke) en el mismo change. No hay consumidores externos ni datos persistidos. Rollback: restaurar el placeholder y la configuración anterior de showcase/story; no afecta a `@vitral/patterns` ni al backoffice.

## Open Questions

Ninguna bloqueante. La forma exacta del payload de cada pattern y sus escenarios adicionales se decidirá al extraer cada pattern, respetando el contrato y la convención de ids definidos aquí.
