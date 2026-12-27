# Foundation: qué logramos con `add-foundation-layer`

## En una frase

Con este change construimos los cimientos de UI de la librería para poder extraer los patterns reales (`multi-select`, `filter-pills`, etc.) sin que cada uno dependa directamente de Spartan, ng-icons o CDK, y sin obligar al consumidor final a configurar Tailwind.

Todavía no hay patterns públicos nuevos. Lo que hay es la base sobre la que se construirán.

## El problema que resuelve

Antes de este change, la librería no tenía:

- colores/tokens propios con tema claro y oscuro;
- una forma de distribuir estilos a consumidores externos;
- una frontera que impidiera que cada pattern importara directamente Spartan, ng-icons o CDK;
- componentes base propios para botones e iconos.

Si empezábamos a extraer patterns sin esto, cada componente arrastraría sus propias dependencias de UI y su propio criterio visual. Cambiar después la librería de iconos o la de Spartan obligaría a tocar todos los patterns, y cada aplicación consumidora tendría que replicar la configuración de Tailwind.

## Qué existe ahora

### 1. Una frontera única: `@vitral/patterns/foundation`

Es una capa técnica **interna de la librería**, no un producto para el consumidor final.

- Los patterns que extraigamos consumen desde `@vitral/patterns/foundation`.
- Solo foundation puede importar Spartan, ng-icons, CDK y helpers de clases (`clsx`, `tailwind-merge`).
- El consumidor final usará los patterns publicados desde `@vitral/patterns` y el CSS `@vitral/patterns/styles.css`; no necesita importar foundation directamente.

La regla está protegida por ESLint: si alguien intenta importar `@spartan-ng/*`, `@ng-icons/*` o `@angular/cdk*` fuera de foundation, `yarn lint` falla. También se mantiene la frontera de `ngx-translate`.

Además, los tipos públicos de foundation son propios de Vitral (`VitralButtonVariant`, `VitralIconName`, etc.); no reexportamos tipos de terceros. Así el día de mañana se puede cambiar la implementación interna sin romper la API de los patterns.

### 2. Dos wrappers iniciales: `VitralButton` y `VitralIcon`

Son componentes propios de Vitral, no exponemos directamente los de Spartan ni ng-icons.

- **`vitral-button`**: variantes (`default`, `secondary`, `outline`, `ghost`, `destructive`, `link`), tamaños (`sm`, `default`, `lg`, `icon`), `type` con `button` por defecto, `disabled`, `loading` con spinner y bloqueo de interacción, y proyección de contenido.
- **`vitral-icon`**: registro curado inicial de 17 iconos Lucide con nombres lógicos (`check`, `search`, `loader`, `moon`, `sun`, etc.), tamaños configurables y dos modos de accesibilidad:
  - sin `label` → decorativo (`aria-hidden="true"`);
  - con `label` → etiquetado (`role="img"` + `aria-label`).

Esto responde a una duda posible: **el botón actual no es un envoltorio directo de un componente de Spartan**. Es un componente propio construido con los tokens de Vitral y convenciones adaptadas de las variantes de Spartan. Spartan y CDK quedan disponibles como dependencias internas de foundation para cuando un pattern necesite overlays u otras primitivas.

### 3. Tokens semánticos y tema claro/oscuro

Creamos una fuente única de verdad en `projects/patterns/styles/tokens.css` con variables `--vitral-*` para superficies, texto, marca, estados, bordes, radio y tipografía.

La idea clave es que los componentes usan **nombres semánticos**, no colores concretos:

- un botón usa `bg-primary`, no `bg-blue-500`;
- un texto atenuado usa `text-muted-foreground`;
- un borde usa `border-input`.

El preset `projects/patterns/tailwind.preset.js` traduce esas clases a las variables `--vitral-*`. Consecuencias:

- El tema claro vive en `:root` y el oscuro en `.dark`.
- Agregar la clase `dark` al elemento raíz cambia el tema **sin recompilar CSS**.
- Un consumidor puede redefinir `--vitral-primary` en su propio contenedor y cambiar el aspecto de su subárbol sin tocar la librería.
- Showcase y Storybook usan exactamente los mismos tokens y preset, así que lo que se ve en documentación no diverge del CSS publicado.

Los valores están en canales HSL para que sigan funcionando modificadores de opacidad de Tailwind como `bg-primary/90`.

### 4. Distribución de estilos precompilada

`yarn build:patterns` ahora genera, además del paquete Angular, el archivo:

```text
dist/patterns/styles.css
```

expuesto en el manifiesto como:

```text
@vitral/patterns/styles.css
```

Ese archivo contiene:

- los tokens `--vitral-*`;
- solo las utilidades de Tailwind usadas por la librería;
- **ningún preflight de Tailwind**, para no resetear los estilos base de la aplicación consumidora.

Por eso el consumidor no necesita instalar Tailwind como dependencia de runtime ni agregar la librería a su `content`. Tailwind se usa únicamente en el build del workspace y en showcase/Storybook.

### 5. Calidad, documentación y OpenSpec

- Hay specs para `VitralButton`, `VitralIcon` y el cambio de tema en showcase.
- Se verificaron `yarn lint`, `yarn test`, `yarn build` y `yarn build:storybook`.
- Se inspeccionó `dist/patterns`: peers de UI declarados, sin Tailwind ni `@vitral/fixtures` como dependencias obligatorias.
- `THIRD_PARTY_NOTICES.md` registra licencias y atribuciones.
- El change OpenSpec quedó archivado en `openspec/changes/archive/2026-12-27-add-foundation-layer/` y la spec principal consolidada en `openspec/specs/platform/foundation/spec.md`.

## Qué no hemos logrado todavía

Para que no haya confusión sobre el alcance:

- No extrajimos `multi-select`, `filter-pills` ni ningún pattern público.
- No hay catálogo público de primitivas ni wrappers de overlay/dialog/form todavía; se agregarán cuando un pattern los necesite.
- Foundation es una capa interna/inestable para los patterns; el consumidor final no debería construir su aplicación directamente sobre foundation.
- El paquete publicado declara peers de UI (`@angular/cdk`, `@ng-icons/core`, `@ng-icons/lucide`, `@spartan-ng/brain`) porque foundation los necesita; Tailwind no está entre las dependencias de runtime.
- La licencia sigue siendo MIT provisional y el publish a npm sigue pendiente de confirmar scope y licencia.
- El showcase tiene una sección temporal de smoke de foundation que se reemplazará en `add-showcase-docs`.

## Cómo se usará en el próximo pattern

Cuando extraigamos, por ejemplo, `multi-select`:

1. Usará clases semánticas (`bg-background`, `text-muted-foreground`, etc.) y los wrappers `vitral-button` / `vitral-icon`.
2. Si necesita un icono nuevo o un wrapper de UI, el cambio se hace dentro de foundation, no en el pattern.
3. ESLint impedirá que el pattern importe directamente Spartan, ng-icons o CDK.
4. El CSS necesario saldrá automáticamente en `@vitral/patterns/styles.css` al ejecutar `yarn build:patterns`.
5. El consumidor final solo importará el pattern y `@vitral/patterns/styles.css`.
