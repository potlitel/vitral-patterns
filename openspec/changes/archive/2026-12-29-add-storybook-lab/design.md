# Design

## Context

Ver `proposal.md` para la motivación. El bootstrap dejó Storybook 10.6.11 con `@storybook/angular` y un builder Webpack compatible con Angular 20, una única story smoke en `projects/patterns/src/lib/smoke.stories.ts` con placeholders y `.storybook/main.ts` sin addons. Los changes `add-i18n-core`, `add-foundation-layer` y `add-fixtures-and-scenarios` agregan `@vitral/patterns/i18n`, los wrappers/tokens de foundation y los escenarios `demoScenarios`.

Storybook 10 ya incorpora controls, actions, viewport, backgrounds y toolbar en core; `@storybook/addon-essentials` dejó de existir. `@storybook/addon-vitest` requiere la integración Vite/Angular 21, no disponible en Angular 20 con builder Webpack, por lo que la automatización de historias se hace con `@storybook/test-runner` y Playwright. La publicación de la librería sigue condicionada a revisión legal y el backoffice no se modifica.

## Goals / Non-Goals

**Goals:**

- Tener un laboratorio aislado que reproduzca el idioma, tema y estilos reales de los patterns.
- Consumir las piezas de plataforma ya definidas (i18n, foundation, fixtures) sin adaptadores duplicados.
- Convertir accesibilidad e interacciones en verificaciones automáticas que fallen el build/test ante regresiones.
- Dejar una convención clara para que cada pattern futuro agregue sus historias sin tocar la configuración base.

**Non-Goals:**

- No extraer patterns ni crear historias de componentes que todavía no existen; el laboratorio muestra foundation, i18n y fixtures con datos demo.
- No construir el docs site público ni el playground del showcase: eso corresponde a `add-showcase-docs`.
- No configurar CI, publicación, releases ni Chromatic; el pipeline de release consumirá `yarn test:storybook`.
- No migrar a Angular 21, Vite ni `@storybook/addon-vitest`, ni agregar `@storybook/addon-essentials`.
- No cubrir navegadores distintos de Chromium headless ni regresión visual en v1.

## Decisions

### 1. Configuración de Storybook 10 con builder Webpack de Angular 20

Se mantienen las versiones del workspace (`storybook` y `@storybook/angular` 10.6.11) y el framework `@storybook/angular` con el builder de `angular.json`. Se instalan como devDependencies los addons separados de Storybook 10:

- `@storybook/addon-docs` para tablas de props/autodocs de las stories de laboratorio;
- `@storybook/addon-a11y` para chequeos axe y `parameters.a11y.test = 'error'`;
- `@storybook/addon-themes` para alternar tema con clase;
- `@storybook/test-runner` y `playwright` para ejecutar historias en CI local;
- helpers de servidor (`concurrently`, `http-server`, `wait-on` o equivalente) para servir `storybook-static` mientras corre el test-runner.

Los controles, actions, viewport, backgrounds y globals salen de core; no se agrega `@storybook/addon-essentials` (eliminado en Storybook 10) ni `@storybook/addon-vitest` (exige Angular 21/Vite). Las stories siguen viviendo junto a los fuentes en `projects/patterns/**/*.stories.ts`, excluidas del `tsconfig.lib.json` y por lo tanto de `dist/patterns`.

Alternativa descartada: usar portable stories dentro de Karma/Jasmine. No cubre la interacción real con la toolbar, el tema ni axe en el navegador de Storybook; el test-runner sí recorre las historias tal como se publican en el catálogo.

### 2. Preview global con i18n, foundation y toolbar

El preview base de `.storybook/preview.ts` importa los estilos compartidos de foundation (tokens/preset definidos en `add-foundation-layer`), de modo que el canvas usa las mismas variables `--vitral-*` que showcase y el CSS publicado. Se registran:

- **Globals de Storybook:** `locale` con opciones `es` y `en` (inicial `es`) y `theme` con `light` y `dark` (inicial `light`), visibles en la toolbar mediante `globalTypes`/`initialGlobals`.
- **Tema:** `withThemeByClassName` de `@storybook/addon-themes` con `light → ''` y `dark → 'dark'` aplicado al elemento raíz del documento; los tokens de foundation reaccionan a `.dark`.
- **Providers:** decorator global con `applicationConfig`/providers que provee `provideVitralI18n` y un componente contenedor de sincronización que inyecta `VitralI18nService` y aplica `setLocale` cuando cambia el global `locale`, además de fijar `document.documentElement.lang`.
- **Fondo y layout:** el canvas usa las superficies de foundation para que las variantes claras/oscuras sean legibles; no se usan estilos hardcodeados fuera de tokens.

El wrapper de sincronización es necesario porque las historias Angular mantienen su inyector entre cambios de global; recrear providers por render puede no propagar el locale. El wrapper consume la señal del servicio y actualiza el estado reactivamente, sin recargar el iframe. Se documenta que las historias deben leer textos con `i18n.t(...)` o desde el servicio, no con literales fijos.

### 3. Catálogo de historias del laboratorio

Se elimina la story smoke con placeholders y se crean historias tipadas con `Meta`/`StoryObj`:

- **`Platform/Foundation/Button`**: variantes, tamaños, estado deshabilitado/cargando y una historia interactiva con host que muestra el resultado del click.
- **`Platform/Foundation/Icon`**: icono decorativo, icono etiquetado y tamaños.
- **`Platform/Lab/Scenarios`**: historias explícitas `Basic`, `Empty`, `Loading`, `Error` y `ManyItems`, cada una resolviendo su escenario de `demoScenarios` por id y mostrando título/descripción en el locale activo con los componentes de foundation.
- **`Platform/Lab/Interaction`** (o la historia interactiva de botón): usa `fn`/estado local para comprobar que el click del usuario produce el cambio esperado.

Las historias de escenarios se exportan de forma explícita (`export const Basic: Story = ...`) en lugar de generarse con `Object.fromEntries` dinámico, porque el indexador estático de Storybook necesita detectar cada export. Los datos salen siempre de `@vitral/fixtures` (nunca copias locales) y no hay llamadas de red.

`@storybook/addon-docs` queda disponible y las historias de foundation pueden usar `tags: ['autodocs']`; la documentación pública y bilingüe de patterns vivirá en el showcase (`add-showcase-docs`), no en MDX de Storybook. Esto evita dos fuentes de documentación para el usuario final.

### 4. Accesibilidad e interacciones obligatorias

- En `.storybook/preview.ts` se fija `parameters.a11y.test = 'error'`: si axe detecta violaciones, la verificación de la historia falla en modo test.
- Todos los botones solo-icono llevan etiqueta accesible; `VitralIcon` se usa en modo decorativo cuando acompaña texto y etiquetado cuando es el único contenido.
- Se usa `storybook/test` (no `@storybook/test`, deprecado) para `expect`, `userEvent` y `fn`. La historia interactiva tienen un `play` que interactúa con el DOM renderizado y afirma el resultado, sirviendo de ejemplo para los patterns.
- Se verifica contra las historias reales que un fallo de aserción o una violación de accesibilidad produzcan salida distinta de cero; ese chequeo negativo es temporal durante la implementación y no se deja una historia rota.

### 5. Ejecución automatizada con test-runner y Playwright

Se agrega `@storybook/test-runner` (que usa Jest + Playwright) y el navegador Chromium de Playwright como devDependencies. El script `test:storybook`:

1. construye Storybook con `yarn build:storybook`;
2. sirve `storybook-static` en el puerto 6006 con un servidor estático;
3. espera a que el puerto responda;
4. ejecuta `test-storybook` en modo headless contra esa URL, recorriendo todas las historias, sus `play` y los chequeos axe configurados;
5. detiene el servidor al terminar y propaga el código de salida.

Se documenta `npx playwright install chromium` para desarrollo local; el workflow de CI de `add-release-pipeline` instalará Chromium y sus dependencias del sistema. El script no necesita credenciales ni red externa salvo la descarga inicial del navegador.

Alternativa descartada: usar solo `storybook dev` para testear; el build estático es el artefacto que se publica/comparte y detecta antes errores de indexación, estilos o imports que el dev server puede ocultar.

### 6. Aislamiento y documentación

Las dependencias nuevas son devDependencies raíz; `@vitral/patterns` no las declara ni las importa en código publicado. Las stories y `.storybook` quedan fuera de `ng-packagr` (exclusión actual de `*.stories.ts` y `tsconfig.lib.json`), por lo que `dist/patterns` no las incluye. Se agrega `.storybook/README.md` y una sección en el README raíz con:

- cómo levantar el laboratorio y ejecutar `yarn test:storybook`;
- cómo declarar historias tipadas consumiendo i18n/fixtures/foundation;
- cómo funcionan locale/tema en la toolbar y la regla de no usar literales fijos;
- cómo interpretar y corregir fallos de axe/interacciones;
- requisito de Chromium/Playwright y relación con el futuro CI.

## Risks / Trade-offs

- [Playwright descarga navegadores y pesa en CI] → Es devDependency y solo se instala Chromium; el pipeline de release cachea/instala con dependencias del sistema. Karma sigue usando el Chrome del entorno.
- [El test-runner con builder Webpack puede ser sensible a puertos/tiempos] → El script espera el puerto y mata el servidor al final; se documenta el puerto 6006 y se permite sobrescribirlo por variable de entorno si hace falta.
- [La story demo no representa patterns reales] → Es explícitamente un laboratorio de plataforma; cada pattern agregará sus historias y escenarios al extraerse, reutilizando la misma configuración.
- [Doble documentación Storybook vs showcase] → Storybook se limita a autodocs de laboratorio/lab interno; la documentación bilingüe de usuario final queda en el showcase.
- [Dependencias de Storybook en el paquete publicado] → Verificación por build e inspección de `dist/patterns` y `projects/patterns/package.json`; todas las dependencias nuevas son devDependencies del workspace.
- [Violaciones de accesibilidad en tokens de foundation] → La configuración `a11y.test = 'error'` las detecta temprano y obliga a ajustar tokens/etiquetas en foundation antes de extraer patterns.

## Migration Plan

No hay consumidores externos. Se reemplaza la story smoke por las historias de laboratorio y se actualiza la configuración de Storybook; las stories existentes dejan de importar placeholders. Rollback: retirar addons, dependencias y script `test:storybook`, restaurar `.storybook/main.ts`/`preview.ts` y la story smoke; no hay datos persistidos ni cambios en el paquete publicado.

## Open Questions

Ninguna bloqueante. La versión exacta de `@storybook/test-runner`, `playwright` y helpers de servidor se fijará al implementar según compatibilidad con Storybook 10.6.11 y Node 20+; si el test-runner presenta un problema con Angular 20/Webpack, se factibiliza el mismo contrato vía Playwright directo sin cambiar los requisitos de ejecución headless.
