# Third-Party Notices

Este archivo registra las piezas de terceros utilizadas por `@vitral/patterns` y las atribuciones aplicables a las partes adaptadas dentro de la capa foundation. La licencia de Vitral es MIT provisional; la confirmación legal definitiva sigue pendiente antes de publicar el paquete.

## Resumen de dependencias y piezas adaptadas

| Pieza | Versión fijada en el workspace | Licencia | Uso en Vitral | Archivo(s) relacionado(s) |
| --- | --- | --- | --- | --- |
| `@spartan-ng/brain` (Spartan) | `0.0.1-alpha.707` | MIT | Peer de UI declarado para foundation; se adaptaron convenciones de variantes, tamaños y composición de clases del botón al lenguaje visual propio de Vitral, sin copiar el preset Tailwind 4 ni ejecutar el CLI de Spartan. | `projects/patterns/foundation/src/lib/button/vitral-button.ts`, `projects/patterns/package.json` |
| `@ng-icons/core` | `31.4.0` | MIT | Encapsulado por `VitralIcon` como renderizador de los iconos del registro curado. | `projects/patterns/foundation/src/lib/icon/vitral-icon.ts` |
| `@ng-icons/lucide` / iconos Lucide | `31.4.0` | ISC | Registro curado inicial de iconos Lucide (`check`, `chevronDown`, `chevronLeft`, `chevronRight`, `chevronUp`, `chevronsUpDown`, `circleX`, `file`, `filter`, `loader`, `moon`, `plus`, `search`, `sun`, `trash`, `upload`, `x`) expuesto mediante nombres lógicos de Vitral. | `projects/patterns/foundation/src/lib/icon/vitral-icon.ts` |
| `@angular/cdk` | `20.2.14` | MIT | Peer de UI disponible para los patterns que necesiten primitivas de CDK, siempre detrás de foundation; no se modificó su código. | `projects/patterns/package.json` |
| `clsx` | `2.1.1` | MIT | Helper interno de composición de clases usado por los wrappers de foundation. | `projects/patterns/foundation/src/lib/class-composition.ts` |
| `tailwind-merge` | `2.6.0` | MIT | Helper interno que resuelve conflictos de utilidades Tailwind en la composición de clases de los wrappers. | `projects/patterns/foundation/src/lib/class-composition.ts` |
| `tailwindcss` | `3.4.19` | MIT | Herramienta de build (no dependencia de runtime del consumidor) que genera `dist/patterns/styles.css` con tokens y utilidades. | `scripts/build-patterns-styles.js`, `projects/patterns/styles/library.css` |
| `tslib` | `^2.3.0` | 0BSD | Dependencia de runtime generada por Angular para helpers de TypeScript. | `projects/patterns/package.json` |

## Atribuciones de las piezas adaptadas

- **Spartan (`@spartan-ng/brain`)**: `VitralButton` adapta el patrón de variantes/estilos de Spartan helm (estados, tamaños y combinación de clases) a los tokens semánticos `--vitral-*` y a la API tipada propia de Vitral. Copyright de Spartan y contribuyentes del proyecto Spartan, bajo licencia MIT.
- **ng-icons y Lucide**: `VitralIcon` encapsula `@ng-icons/core` y el set `@ng-icons/lucide`; los SVG de Lucide incluidos en el registro curado provienen de Lucide (https://lucide.dev), distribuidos bajo licencia ISC. `@ng-icons/core` es Copyright de ng-icons contributors, bajo licencia MIT.
- **Angular CDK**: declarado como peer de UI para patterns que lo requieran; Copyright Google LLC, bajo licencia MIT.
- **Helpers de clases**: `clsx` (Copyright Luke Edwards) y `tailwind-merge` (Copyright Dany Castillo), ambos bajo licencia MIT.

## Textos de licencia

### MIT License

Aplica a `@spartan-ng/brain`, `@ng-icons/core`, `@angular/cdk`, `clsx`, `tailwind-merge` y `tailwindcss`, con el copyright de cada proyecto indicado en la sección anterior.

```text
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### ISC License (iconos Lucide)

Aplica a los iconos Lucide distribuidos a través de `@ng-icons/lucide`, Copyright (c) Lucide Contributors.

```text
Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

### 0BSD (tslib)

Aplica a `tslib`, Copyright (c) Microsoft Corporation.

```text
Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
```
