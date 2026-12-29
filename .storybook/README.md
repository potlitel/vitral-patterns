# Laboratorio de Storybook

Storybook es el laboratorio interno de Vitral para revisar patterns, foundation, i18n, temas y escenarios demo sin tocar el backoffice ni el paquete publicado. Usa `@storybook/angular` 10.6.11 sobre Angular 20 con el builder Webpack del workspace y vive fuera de `dist/patterns`.

El primer pattern público (`VitralMultiSelect`) ya tiene sus historias en este laboratorio (`Patterns/MultiSelect`), que sirven como material de onboarding y referencia. Cada pattern nuevo debe incorporar sus propias historias junto al componente siguiendo las convenciones de esta guía.

## Qué logramos con este laboratorio

Con este change logramos tener un laboratorio interno de componentes funcionando y confiable. En palabras simples:

- Un lugar único para ver los componentes: patterns como `VitralMultiSelect`, botones, iconos y escenarios demo se pueden revisar sin levantar la aplicación completa ni tocar el backoffice.
- Cambio de idioma y tema en vivo: desde una barra se puede pasar de español a inglés y de tema claro a oscuro, y todo se actualiza al instante, sin recargar.
- Escenarios de ejemplo reales: se muestran los casos básicos, vacío, cargando, error y muchos ítems —y en `Patterns/MultiSelect` también preseleccionado— usando los datos compartidos del proyecto, no copias sueltas.
- Botones y controles que de verdad se prueban: se simula un clic de usuario y se verifica que el resultado visible cambie; además, una historia comprueba que el tema oscuro realmente cambie los colores.
- Accesibilidad como requisito obligatorio: si un componente tiene un problema de accesibilidad (por ejemplo, un botón con solo un icono y sin nombre para lectores de pantalla), las pruebas fallan automáticamente. De paso corregimos el color del botón destructivo para que tenga buen contraste.
- Una sola orden para verificar todo: yarn test:storybook prepara el catálogo, lo sirve y revisa todas las historias con un navegador automático. Si algo falla, el comando lo avisa con error.
- El paquete publicado sigue limpio: las historias y herramientas de prueba son solo para desarrollo; no viajan dentro de la librería que se entregaría a otros equipos.
- Documentación clara: quedó explicado cómo usar el laboratorio, cómo agregar nuevas historias y qué pasos seguir para probar accesibilidad e interacciones.

En resumen: pasamos de tener una prueba mínima de Storybook a tener un laboratorio útil, documentado y protegido por pruebas automáticas para seguir construyendo los patterns con más seguridad.

## Requisitos

- Node.js >= 20.19.0 y Yarn 4 (mismas versiones que el resto del workspace).
- Chrome o Chromium para los tests de Karma (`yarn test`).
- Chromium de Playwright para `yarn test:storybook`. Instalarlo una vez por máquina:

```bash
npx playwright install chromium
```

En Linux o CI puede requerirse además las dependencias del sistema (`npx playwright install --with-deps chromium`). El runner usa Chromium headless por defecto.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `yarn storybook` | Levanta el laboratorio en desarrollo en `http://localhost:6006` |
| `yarn build:storybook` | Genera el catálogo estático en `storybook-static/` |
| `yarn test:storybook` | Construye Storybook, sirve `storybook-static` en local, espera el puerto, ejecuta `@storybook/test-runner` con Playwright headless sobre todas las historias y propaga el código de salida |

`yarn test:storybook` usa el puerto `6006` en `127.0.0.1`; se puede cambiar con `STORYBOOK_PORT=6007 yarn test:storybook`. El servidor estático se detiene al terminar, incluso si el runner falla. Para depurar una historia concreta en el navegador, conviene usar `yarn storybook` y abrir el panel de accesibilidad o de interacciones.

## Configuración base

- `.storybook/main.ts` registra `@storybook/addon-docs`, `@storybook/addon-a11y` y `@storybook/addon-themes`. No se incluye el paquete legacy de essentials (eliminado en Storybook 10) ni la integración de Vitest (requiere Angular 21/Vite). El glob de historias es `projects/patterns/**/*.stories.ts`.
- `.storybook/preview.ts` provee `provideVitralI18n()` mediante `applicationConfig` y envuelve cada historia con `StorybookLocaleSync`, que inyecta `VitralI18nService` y sincroniza el global `locale` con `setLocale()` y `document.documentElement.lang`.
- La toolbar expone dos globals:
  - `locale`: `es` (inicial) o `en`.
  - `theme`: `light` (inicial) o `dark`. `withThemeByClassName` de `@storybook/addon-themes` agrega o quita la clase `.dark` en el elemento raíz (`<html>`), por lo que los tokens de foundation cambian sin recargar.
- Los estilos y tokens compartidos se consumen desde `projects/patterns/styles/tokens.css` y los estilos base del showcase. No se duplican variables `--vitral-*` ni se hardcodean colores en `.storybook`.
- `parameters.a11y.test` está fijado en `'error'`: cualquier violación de axe hace fallar la verificación de la historia.

## Convenciones para historias

1. **CSF tipado:** usar `Meta<MiComponente>` y `StoryObj<MiComponente>` de `@storybook/angular`, con `title`, `component`, `args` y `argTypes` explícitos. Las historias de escenarios se exportan explícitamente (`export const Basic: Story = ...`), no de forma dinámica, para que el indexador estático las detecte.
2. **Ubicación:** las historias de patterns y foundation viven junto a su componente (`projects/patterns/src/lib/**/*.stories.ts`, por ejemplo `multi-select/vitral-multi-select.stories.ts`, y `projects/patterns/foundation/src/lib/**/*.stories.ts`); las historias de laboratorio, en `projects/patterns/src/stories/*.stories.ts`. Siguen el glob de Storybook y quedan excluidas de `tsconfig.lib.json` y de `dist/patterns`.
3. **Textos con i18n:** consumir claves desde `@vitral/patterns/i18n` con `VitralI18nService.t(...)` o `VITRAL_DEFAULT_DICTIONARIES`, sin literales fijos de UI. Para que un texto reaccione al selector de idioma, leer `i18n.t(...)` en la plantilla o derivarlo con `computed()` desde `i18n.locale()` (ver `projects/patterns/src/stories/scenarios.stories.ts` y `multi-select/vitral-multi-select.stories.ts`).
4. **Componentes de patterns y foundation:** renderizar el pattern desde `@vitral/patterns` y los wrappers desde `@vitral/patterns/foundation`; no importar Spartan, ng-icons ni CDK directamente en historias fuera de foundation.
5. **Datos con fixtures:** los escenarios se resuelven por `id` desde la colección correspondiente de `@vitral/fixtures` (`demoScenarios` para laboratorio, `multiSelectScenarios` para `Patterns/MultiSelect`) y se muestran con título y descripción en el locale activo. No copiar datos localmente, no usar marcadores temporales y no hacer llamadas de red (`fetch`, `HttpClient`, URLs externas).
6. **Tema:** las superficies usan clases semánticas (`bg-background`, `bg-card`, `text-foreground`, `border-border`, etc.) para que `light`/`dark` se refleje solo con tokens. Evitar colores hardcodeados.

## Interacciones con `storybook/test`

Las interacciones se escriben en `play` con `expect`, `userEvent`, `fn`, `within` y demás utilidades de `storybook/test` (no `@storybook/test`, deprecado). El patrón recomendado es un componente host con estado local visible y un callback opcional para espiar el evento:

```ts
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';

export const Interactive: Story = {
  args: {
    onAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Limpiar' }));
    expect(canvas.getByTestId('click-result').textContent?.trim()).toBe('1');
    expect(args['onAction']).toHaveBeenCalledTimes(1);
  },
};
```

Referencias reales en el catálogo:

- `Platform/Foundation/Button › Interactive`: usa `userEvent.click`, `fn()` y afirma un cambio visible en el host.
- `Platform/Lab/Theme › Theme Smoke`: compara `getComputedStyle(...).backgroundColor` de una superficie antes y después de agregar `.dark` al elemento raíz.
- `Patterns/MultiSelect › SearchAndSelect` y `KeyboardNavigation`: montan un host con `FormControl<VitralMultiSelectValue[]>` y `multiSelectScenarios`, y verifican búsqueda, selección, botón de quitar, contador, teclado y `Escape` con foco de vuelta en el trigger. El host presenta el escenario localizado, cantidad de ítems, resumen de seleccionados, atajos de teclado e inspector en vivo con el JSON del `FormControl` y el registro de `selectionChange`.

Un fallo de `play` hace fallar `yarn test:storybook` con código distinto de cero.

## Accesibilidad

- Todas las historias deben ser axe-clean con `parameters.a11y.test = 'error'`.
- Los iconos que acompañan texto son decorativos (`<vitral-icon name="..." size="sm" />`, que emite `aria-hidden="true"`). Los iconos solos o botones solo-icono deben exponer nombre accesible: `<vitral-icon [label]="..." />` genera `role="img"` y `aria-label`, y el botón toma ese nombre.
- La historia `Platform/Foundation/Button › IconOnly` verifica este caso; si se quita el `label`, axe reporta `button-name` y el runner falla.
- Para depurar una violación, el runner imprime el enlace `http://127.0.0.1:6006/?path=/story/...&addonPanel=storybook/a11y/panel`; en desarrollo se puede abrir el panel de accesibilidad directamente en `yarn storybook`.

## Aislamiento y CI

Las stories, la configuración de `.storybook/` y las dependencias de Storybook (`@storybook/*`, `playwright`, `@storybook/test-runner`, helpers de servidor) son solo devDependencies de la raíz. `projects/patterns/package.json` no debe declarar addons ni test-runner, y `dist/patterns` no debe contener historias, configuración de Storybook ni imports de `@vitral/fixtures`; se puede comprobar con `yarn build:patterns` y una búsqueda en `dist/patterns`.

El change `add-release-pipeline` consumirá `yarn test:storybook` en CI; allí deberán instalarse Chromium de Playwright y sus dependencias de sistema antes de ejecutar el comando. Todavía no hay CI configurada en el repositorio.
