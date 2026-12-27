# @vitral/patterns

Librería Angular de patterns reutilizables de la marca Vitral. El paquete incluye el placeholder de bootstrap y el core de internacionalización; los patterns se incorporan en los siguientes changes.

## Entry points

| Import | Contenido | Dependencias |
| --- | --- | --- |
| `@vitral/patterns` | Placeholder y futuros patterns | Angular |
| `@vitral/patterns/i18n` | Core i18n: diccionarios `es`/`en`, locale reactivo, fallback, interpolación, overrides y helper de testing | Angular |
| `@vitral/patterns/ngx-translate` | Puente opcional que registra y sincroniza los diccionarios con `ngx-translate` | Core i18n + `@ngx-translate/core` (`>=16 <18`, peer opcional) |

El entry point `@vitral/patterns/i18n` no importa `@ngx-translate/core` ni `@ngx-translate/http-loader`. Solo el puente puede importar `@ngx-translate/core`.

## i18n

### Provider y consumo

Configura el core en el bootstrap de la aplicación. `defaultLocale` es `es` por defecto y `fallbackLocale` es `en` por defecto.

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideVitralI18n } from '@vitral/patterns/i18n';

import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideVitralI18n({
      defaultLocale: 'es',
      fallbackLocale: 'en',
    }),
  ],
});
```

`VitralI18nService` expone `locale` como señal reactiva, `t(key, params?)` y `setLocale(locale)`.

```ts
import { Component, inject } from '@angular/core';
import { VitralI18nService } from '@vitral/patterns/i18n';

@Component({
  selector: 'vitral-example',
  template: `
    <button type="button" (click)="i18n.setLocale(i18n.locale() === 'es' ? 'en' : 'es')">
      {{ i18n.t('vitral.common.close') }}
    </button>
    <p>{{ i18n.t('vitral.common.loading') }}</p>
  `,
})
export class ExampleComponent {
  readonly i18n = inject(VitralI18nService);
}
```

Leer `t()` dentro de una plantilla registra la dependencia de la señal `locale`, por lo que el componente se actualiza al cambiar de idioma sin recargar.

### Claves namespaced y diccionarios por defecto

Las claves siguen el contrato `vitral.<namespace>.<clave>`, donde el namespace puede ser `common` o el nombre de un pattern. Las claves iniciales de `vitral.common.*` son:

| Clave | `es` | `en` |
| --- | --- | --- |
| `vitral.common.loading` | `Cargando…` | `Loading…` |
| `vitral.common.clear` | `Limpiar` | `Clear` |
| `vitral.common.close` | `Cerrar` | `Close` |
| `vitral.common.search` | `Buscar` | `Search` |
| `vitral.common.noResults` | `Sin resultados` | `No results` |

Ambos diccionarios tienen exactamente las mismas claves, con valores no vacíos y prefijo `vitral.`. Los textos se resuelven primero en el locale activo; si la clave falta, se usa el `fallbackLocale` configurado y, si tampoco existe, `t()` devuelve la misma clave solicitada sin lanzar error.

### Interpolación

`t()` reemplaza marcadores `{{param}}` con los parámetros recibidos. Los marcadores sin parámetro se conservan tal cual.

```ts
provideVitralI18n({
  overrides: {
    es: { 'vitral.common.itemsSelected': '{{count}} elementos seleccionados' },
  },
});
```

```ts
i18n.t('vitral.common.itemsSelected', { count: 3 });
// => '3 elementos seleccionados'
```

### Sobrescrituras y merge

Las sobrescrituras se pasan por locale como claves planas. Se aplican con merge sobre los diccionarios por defecto sin mutar los diccionarios base ni el otro locale, y cada inyector de Angular mantiene su propia copia. Se aceptan claves nuevas además de las existentes.

```ts
provideVitralI18n({
  overrides: {
    es: {
      'vitral.common.close': 'Cerrar ventana',
      'vitral.common.customAction': 'Acción nueva',
    },
    en: {
      'vitral.common.close': 'Dismiss',
    },
  },
});
```

### Testing

`provideVitralI18nTesting` fija el locale y aplica sobrescrituras para pruebas sin el bootstrap completo de la aplicación.

```ts
import { TestBed } from '@angular/core/testing';
import { VitralI18nService, provideVitralI18nTesting } from '@vitral/patterns/i18n';

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: provideVitralI18nTesting({
      locale: 'en',
      overrides: {
        en: { 'vitral.common.search': 'Find' },
      },
    }),
  });
});

it('resuelve el texto sobrescrito', () => {
  const i18n = TestBed.inject(VitralI18nService);
  expect(i18n.locale()).toBe('en');
  expect(i18n.t('vitral.common.search')).toBe('Find');
});
```

### Puente opcional con ngx-translate

Instala `@ngx-translate/core` (`>=16 <18`) solo si tu aplicación ya usa ngx-translate y agrega `provideVitralI18nWithNgxTranslate` junto al `provideTranslateService` de la aplicación. El puente no configura loaders, `HttpClient` ni el idioma inicial: eso sigue siendo responsabilidad de la app.

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { provideVitralI18nWithNgxTranslate } from '@vitral/patterns/ngx-translate';

import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideTranslateService(),
    provideVitralI18nWithNgxTranslate({
      defaultLocale: 'es',
      fallbackLocale: 'en',
      overrides: {
        es: { 'vitral.common.close': 'Cerrar ventana' },
      },
    }),
  ],
});
```

El puente registra los diccionarios `es` y `en` (defaults + overrides) en `TranslateService`, lee el idioma activo al iniciar, se suscribe a `onLangChange` y sincroniza el locale del core. Si el idioma activo de ngx-translate no es `es`/`en`, Vitral usa el `fallbackLocale` configurado. Cuando se llama a `i18n.setLocale(locale)`, el core delega en `translate.use(locale)` y el cambio vuelve por `onLangChange`, manteniendo una sola fuente de verdad.

Las claves `vitral.*` en ngx-translate son propiedad de Vitral. Para cambiar textos en una app con ngx-translate, usa las sobrescrituras de `provideVitralI18nWithNgxTranslate` en lugar de editar directamente esas claves.

## Building

```bash
yarn build:patterns
```

El build de `ng-packagr` genera el Angular Package Format en `dist/patterns`, incluyendo los bundles FESM2022, las declaraciones `.d.ts`, los manifiestos de `dist/patterns/i18n` y `dist/patterns/ngx-translate`, y el `package.json` raíz con el peer opcional `@ngx-translate/core`.

## Running unit tests

```bash
yarn test
```

Incluye las specs del core i18n, las del puente y el chequeo de fronteras que falla si `@ngx-translate/core` se importa fuera de `projects/patterns/ngx-translate`.

## Publishing

Cuando el scope `@vitral` y la licencia estén confirmados:

```bash
cd dist/patterns
npm publish --access public
```
