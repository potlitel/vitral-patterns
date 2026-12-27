# Vitral Patterns Workspace

Workspace Angular 20 para la paleta de patterns reutilizables de la marca **Vitral**. Este repositorio concentra la librería publicable, el showcase de documentación y preview, los fixtures compartidos, Storybook y el tooling de calidad, con OpenSpec como fuente de especificaciones desde el primer commit.

Este bootstrap deja la estructura lista para extraer los primeros patterns. La API pública de la librería expone todavía exports placeholder temporales.

## Requisitos

- Node.js >= 20.19.0
- Yarn 4 (disponible vía Corepack; el proyecto fija `packageManager` en `package.json`)
- Chrome o Chromium instalado para los tests de Karma en modo headless

## Estructura

```text
patterns-workspace/
  projects/
    patterns/          # Librería publicable @vitral/patterns (ng-packagr)
    showcase/          # App Angular standalone de documentación y preview
  libs/
    fixtures/          # Librería compartida @vitral/fixtures (escenarios y datos fake)
  .storybook/          # Configuración de Storybook para Angular
  openspec/            # Specs, changes y contexto del proyecto
  tailwind.config.js   # Configuración base de Tailwind 3.4
```

Los aliases `@vitral/patterns` y `@vitral/fixtures` apuntan a los puntos de entrada de cada librería dentro del workspace. El build de `patterns` genera el paquete Angular Package Format en `dist/patterns`.

## Puesta en marcha

```bash
yarn install
```

## Comandos

| Comando | Descripción |
| --- | --- |
| `yarn start` | Sirve `showcase` en desarrollo (puerto 4200 por defecto) |
| `yarn build` | Compila `patterns`, `fixtures` y `showcase` |
| `yarn build:patterns` | Compila la librería `@vitral/patterns` en `dist/patterns` |
| `yarn build:fixtures` | Compila la librería `@vitral/fixtures` en `dist/fixtures` |
| `yarn build:showcase` | Compila la aplicación `showcase` |
| `yarn test` | Ejecuta los tests de Karma/Jasmine de forma no interactiva |
| `yarn lint` | Ejecuta ESLint con `angular-eslint` sobre el workspace |
| `yarn storybook` | Levanta Storybook en desarrollo (puerto 6006 por defecto) |
| `yarn build:storybook` | Genera el build estático de Storybook en `storybook-static/` |

## Marca, paquete y licencia

- **Marca:** Vitral.
- **Paquete:** `@vitral/patterns`. La disponibilidad del scope `@vitral` en npm se confirma antes del primer publish; si no estuviera disponible, el fallback sin scope es `vitral-ng` o `vitral-ui`.
- **Licencia:** MIT provisional. La licencia definitiva se confirma antes de publicar el paquete.
- **Storybook:** usa `@storybook/angular` 10, compatible con Angular 20.
- **Estilos:** se incluye una base mínima de Tailwind 3.4 para `showcase` y Storybook. La estrategia de distribución de estilos de la librería (preset del consumidor o CSS precompilado) se decide con el primer pattern.

## OpenSpec

El contexto del proyecto vive en `openspec/config.yaml` y los artefactos se escriben en español. El change inicial es `bootstrap-patterns-workspace`.

```bash
openspec validate bootstrap-patterns-workspace
```

Este repositorio no contiene nombres de clientes, secretos ni rutas internas de producción.
