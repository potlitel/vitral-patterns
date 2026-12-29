# @vitral/fixtures

Librería interna de escenarios y datos fake compartidos para Vitral Patterns. La consumen `showcase`, Storybook y los tests del workspace para mostrar los mismos estados de un pattern sin copias locales ni llamadas a APIs reales.

> **Paquete privado:** `libs/fixtures/package.json` declara `"private": true`. No se publica en npm y no forma parte de `dist/patterns`. El código publicado de `@vitral/patterns` no debe importar `@vitral/fixtures` ni declararlo como dependencia; la única dirección permitida es `fixtures → tipos públicos de @vitral/patterns` mediante `import type`.

## Contrato de escenarios

```ts
import type { VitralScenarioCollection } from '@vitral/fixtures';

interface FixtureText {
  es: string;
  en: string;
}

interface VitralScenario<TData> {
  id: string;
  title: FixtureText;
  description: FixtureText;
  data: TData;
}

type VitralScenarioCollection<TData> = readonly VitralScenario<TData>[];
```

- **`id`:** slug estable en kebab-case. Los ids estándar son `basic`, `empty`, `loading`, `error` y `many-items`; se usa el que aplique al estado del pattern y cualquier id adicional debe ser kebab-case.
- **`title` y `description`:** siempre bilingües `es`/`en`, con textos no vacíos. El consumidor elige el campo según su locale; los fixtures no traducen ni importan el core i18n.
- **`data`:** payload tipado por pattern. En estados sin ítems (`loading`, `error`) el payload modela además el estado de la UI.
- **Enumeración:** las colecciones son arreglos de solo lectura que el consumidor recorre para construir selectores de escenarios.

## Colección demo inicial

`demoScenarios` es una `VitralScenarioCollection<DemoScenarioData>` congelada en profundidad:

| `id` | `title.es` / `title.en` | `data.state` | `data.items` |
| --- | --- | --- | --- |
| `basic` | Básico / Basic | `ready` | 6 |
| `empty` | Vacío / Empty | `ready` | 0 |
| `loading` | Cargando / Loading | `loading` | 0 |
| `error` | Error / Error | `error` | 0 |
| `many-items` | Muchos ítems / Many items | `ready` | 50 |

El modelo demo es de plataforma/ejemplo (`DemoItem`: `id`, `name`, `category`, `status`) y no se exporta desde `@vitral/patterns`. Los nombres son sitios portuarios ilustrativos (`Puerto de Buenos Aires`, `Terminal Norte · Rosario`, …); las categorías (`Granos`, `Contenedores`, `Cargas generales`) y los estados (`active`, `inactive`, `pending`) se asignan con el PRNG sembrado.

### Colección multi-select

`multiSelectScenarios` es una `VitralScenarioCollection<MultiSelectScenarioData>` congelada en profundidad, con payload `{ items, selectedValues }`:

| `id` | `title.es` / `title.en` | `data.items` | `data.selectedValues` |
| --- | --- | --- | --- |
| `basic` | Básico / Basic | 6 | `[]` |
| `empty` | Vacío / Empty | 0 | `[]` |
| `many-items` | Muchos ítems / Many items | 50 | `[]` |
| `preselected` | Preseleccionado / Preselected | 6 | primeros 2 ids |

Los ítems se generan con `createMultiSelectItems({ seed, count })` a partir del catálogo portuario sintético compartido (`src/lib/factories/port-catalog.ts`), que combina ciudades y terminales de ejemplo. La semilla decide el orden y los nombres visibles; los ids quedan estables por índice (`multi-001`, `multi-002`, …). Al pedir más de 50 ítems el catálogo se recicla con sufijos numéricos para conservar nombres únicos.

## Determinismo e inmutabilidad

- **`createDemoItems({ seed, count })`:** factory determinista basada en un PRNG interno sembrado (mulberry32). La misma semilla y cantidad producen siempre datos profundamente iguales; otra semilla cambia categorías y estados manteniendo la estructura y los nombres por índice. Los ids se generan por índice (`demo-001`, `demo-002`, …) y son únicos.
- **`createMultiSelectItems({ seed, count })`:** factory determinista que baraja el catálogo portuario con el PRNG sembrado. La misma semilla y cantidad producen los mismos datos; otra semilla cambia los nombres manteniendo ids estables por índice. Devuelve un arreglo nuevo y mutable.
- **Sin fuentes no controladas:** el paquete no usa aleatoriedad no sembrada, fecha actual, identificadores aleatorios sin semilla ni librerías externas de generación de datos. No importa clientes de API, capas de datos remotas ni dependencias de red.
- **Factories frescas:** `createDemoItems` y `createMultiSelectItems` devuelven un arreglo nuevo y mutable en cada llamada para que el consumidor pueda adaptarlo.
- **Escenarios congelados:** `demoScenarios`, `multiSelectScenarios` y cada nivel de su payload están congelados en profundidad con `deepFreeze`. Un intento de mutación del consumidor no altera lo que recibe una lectura posterior; para datos mutables se usa la factory.

## Datos sintéticos

Todos los datos son inventados e ilustrativos (`Puerto de Buenos Aires`, `Terminal Norte · Rosario`, `Granos`, etc.). No representan información operativa real ni contienen información personal, nombres de clientes ni datos de producción. Si un pattern futuro necesita correos o dominios, se usan dominios reservados como `.test` o `.example`. Las fechas, si hacen falta, se representan con constantes ISO fijas.

## Cómo agregar escenarios de un pattern nuevo

1. Crear `libs/fixtures/src/lib/scenarios/<pattern>-scenarios.ts` con el tipo del payload del pattern.
2. Exportar una colección `VitralScenarioCollection<TuPayload>` con los ids estándar que apliquen (`basic`, `empty`, `loading`, `error`, `many-items`) y títulos/descripciones bilingües `es`/`en` no vacíos.
3. Construir el payload con una factory determinista propia (semilla fija y constante) y congelar la colección con `deepFreeze` antes de exportarla.
4. Si el payload reutiliza tipos del pattern, importarlos solo con `import type` desde la API pública de `@vitral/patterns`; nunca importar runtime de patterns ni exponer fixtures desde la librería publicable.
5. Exportar la colección y sus tipos desde `libs/fixtures/src/public-api.ts`.
6. Agregar specs en `libs/fixtures/src/lib/scenarios/` cubriendo enumeración, textos bilingües, determinismo, cantidades y aislamiento de mutaciones.

## Comandos y rutas

```bash
yarn build:fixtures                  # genera dist/fixtures con package.json privado y declaraciones
yarn ng test fixtures --watch=false  # ejecuta las specs de fixtures
yarn test                            # suite completa del workspace
yarn lint                            # ESLint con angular-eslint
yarn build                           # patterns + fixtures + showcase
yarn build:storybook                 # build estático de Storybook
```

Rutas relevantes: `libs/fixtures/package.json`, `libs/fixtures/src/public-api.ts`, `libs/fixtures/src/lib/contracts/`, `libs/fixtures/src/lib/factories/`, `libs/fixtures/src/lib/scenarios/` y `dist/fixtures/`.

## Revisión de datos y dependencias (2026-12-28)

Se inspeccionaron `libs/fixtures/src` y `dist/fixtures`:

- Sin imports de clientes de API, capas de datos remotas, librerías externas de generación de datos ni APIs de red.
- Sin usos de aleatoriedad no sembrada ni de la fecha actual en la construcción de escenarios; el único PRNG es el helper sembrado de `src/lib/factories/prng.ts`.
- Sin datos personales, de clientes ni de producción; los nombres portuarios son ilustrativos y las categorías/estados son sintéticos.
- `dist/fixtures/package.json` se genera con `"private": true` y descripción de paquete interno.
- El build de `@vitral/patterns` no declara ni incluye `@vitral/fixtures`.
