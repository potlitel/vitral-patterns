import type { SiteContent } from './site-content.types';

export const SITE_CONTENT_ES: SiteContent = {
  shell: {
    brandName: 'Vitral',
    brandSuffix: 'Patterns',
    skipToContent: 'Saltar al contenido principal',
    mainLabel: 'Contenido principal',
    primaryNavLabel: 'Navegación principal',
    nav: {
      home: 'Inicio',
      guide: 'Guía',
      patterns: 'Patterns',
      lab: 'Laboratorio',
    },
    localeLabel: 'Idioma del sitio',
    localeNames: {
      es: 'Español',
      en: 'English',
    },
    themeToggle: 'Tema oscuro',
    footer: 'Vitral Patterns · Documentación de la paleta de patterns reutilizables para Angular.',
  },
  pages: {
    home: {
      documentTitle: 'Vitral Patterns — Showcase',
      eyebrow: 'Documentación de patterns',
      title: 'Patterns reutilizables para aplicaciones Angular',
      subtitle:
        'Vitral reúne una paleta de patterns accesibles, tokens semánticos y escenarios compartidos para documentar y probar cada componente desde el primer día.',
      cards: {
        guide: {
          title: 'Guía de consumo',
          description:
            'Instalación, estilos, internacionalización, pruebas y puente opcional con ngx-translate.',
          action: 'Leer la guía',
        },
        patterns: {
          title: 'Catálogo de patterns',
          description:
            'Fichas con documentación bilingüe, playground conectado a fixtures y snippets copiables.',
          action: 'Explorar el catálogo',
        },
        lab: {
          title: 'Laboratorio de plataforma',
          description:
            'Demostración viva del playground con los escenarios demo de @vitral/fixtures y foundation.',
          action: 'Abrir el laboratorio',
        },
      },
      statusTitle: 'Estado actual',
      statusText:
        'El catálogo ya incluye su primer pattern, Selección múltiple, con ficha, playground y snippets. La guía y el laboratorio completan la plataforma en ambos idiomas.',
    },
    guide: {
      documentTitle: 'Guía de consumo — Vitral Patterns',
      eyebrow: 'Guía de consumo',
      title: 'Cómo consumir @vitral/patterns',
      subtitle:
        'Pasos verificados para instalar el paquete, importar sus estilos, activar el i18n y sumar el puente opcional con ngx-translate.',
      tocLabel: 'Secciones de la guía',
      sections: {
        install: {
          id: 'install',
          title: 'Instalación',
          summary: 'Agrega el paquete y sus peers de UI a tu aplicación Angular 20.',
          paragraphs: [
            'El paquete @vitral/patterns se publica como paquete Angular 20. Tu aplicación ya aporta @angular/core, @angular/common y @angular/forms como peers.',
            'Instala también los peers de UI de foundation: @angular/cdk, @ng-icons/core, @ng-icons/lucide y @spartan-ng/brain. Si usas el puente con ngx-translate, agrega @ngx-translate/core en la versión compatible >=16 <18.',
          ],
          snippets: [
            {
              id: 'install-dependencies',
              language: 'bash',
              title: 'Instalar con Yarn',
              code: 'yarn add @vitral/patterns @angular/cdk @ng-icons/core @ng-icons/lucide @spartan-ng/brain',
            },
          ],
        },
        styles: {
          id: 'styles',
          title: 'Estilos y tokens',
          summary:
            'Importa el CSS precompilado una sola vez y consume los tokens semánticos de Vitral.',
          paragraphs: [
            'El build de la librería expone @vitral/patterns/styles.css con los tokens de tema claro y oscuro y las utilidades que usan los wrappers. No incluye el preflight de Tailwind ni requiere Tailwind en runtime.',
            'Agrega el archivo en la configuración de estilos de tu aplicación antes de tus estilos propios o impórtalo desde tu hoja SCSS. El tema oscuro se activa agregando la clase dark al elemento raíz.',
          ],
          snippets: [
            {
              id: 'styles-angular-json',
              language: 'json',
              title: 'Configurar angular.json',
              code: `{
  "styles": [
    "node_modules/@vitral/patterns/styles.css",
    "src/styles.scss"
  ]
}`,
            },
            {
              id: 'styles-scss-import',
              language: 'scss',
              title: 'Importar desde SCSS',
              code: "@import '@vitral/patterns/styles.css';",
            },
          ],
        },
        i18n: {
          id: 'i18n',
          title: 'Internacionalización',
          summary:
            'Configura provideVitralI18n y consume el servicio reactivo para cambiar de idioma sin recargar.',
          paragraphs: [
            'provideVitralI18n registra los diccionarios es y en, el locale inicial (es por defecto) y el fallback (en por defecto). Las claves siguen el contrato vitral.<namespace>.<clave>.',
            'VitralI18nService expone locale como señal, t(clave, params) para traducir y setLocale(locale) para cambiar el idioma. Leer t() en una plantilla actualiza la vista cuando cambia el locale.',
          ],
          snippets: [
            {
              id: 'i18n-app-config',
              language: 'ts',
              title: 'Registrar el provider en app.config.ts',
              code: `import { ApplicationConfig } from '@angular/core';
import { provideVitralI18n } from '@vitral/patterns/i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideVitralI18n({
      defaultLocale: 'es',
      fallbackLocale: 'en',
    }),
  ],
};`,
            },
            {
              id: 'i18n-component',
              language: 'ts',
              title: 'Traducir y cambiar de idioma en un componente',
              code: `import { Component, inject } from '@angular/core';
import { VitralI18nService } from '@vitral/patterns/i18n';

@Component({
  selector: 'app-example',
  template: \`
    <p>{{ i18n.t('vitral.common.search') }}</p>
    <button type="button" (click)="i18n.setLocale(i18n.locale() === 'es' ? 'en' : 'es')">
      ES / EN
    </button>
  \`,
})
export class ExampleComponent {
  readonly i18n = inject(VitralI18nService);
}`,
            },
          ],
        },
        testing: {
          id: 'testing',
          title: 'Testing',
          summary:
            'Usa provideVitralI18nTesting para fijar locale y sobrescrituras en pruebas unitarias.',
          paragraphs: [
            'El helper de testing configura los diccionarios y el locale sin ejecutar el bootstrap completo de la aplicación.',
            'Puedes sobrescribir claves con overrides por locale; las sobrescrituras se combinan con los defaults sin mutarlos.',
          ],
          snippets: [
            {
              id: 'testing-provider',
              language: 'ts',
              title: 'Configurar TestBed con locale inglés',
              code: `import { TestBed } from '@angular/core/testing';
import { VitralI18nService, provideVitralI18nTesting } from '@vitral/patterns/i18n';

TestBed.configureTestingModule({
  providers: provideVitralI18nTesting({
    locale: 'en',
    overrides: { en: { 'vitral.common.search': 'Find' } },
  }),
});

const i18n = TestBed.inject(VitralI18nService);
expect(i18n.t('vitral.common.search')).toBe('Find');`,
            },
          ],
        },
        'ngx-translate': {
          id: 'ngx-translate',
          title: 'Puente con ngx-translate',
          summary:
            'Si tu aplicación ya usa ngx-translate, sincroniza el locale con provideVitralI18nWithNgxTranslate.',
          paragraphs: [
            'Instala @ngx-translate/core (>=16 <18) y registra provideTranslateService junto a provideVitralI18nWithNgxTranslate. El puente no configura loaders, HttpClient ni el idioma inicial de la aplicación.',
            'El puente registra los diccionarios es y en en TranslateService, escucha onLangChange y delega setLocale en translate.use(locale), manteniendo una única fuente de verdad. Las claves vitral.* son propiedad de Vitral; personaliza con overrides.',
          ],
          snippets: [
            {
              id: 'ngx-translate-bootstrap',
              language: 'ts',
              title: 'Bootstrap con ngx-translate',
              code: `import { bootstrapApplication } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { provideVitralI18nWithNgxTranslate } from '@vitral/patterns/ngx-translate';

import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideTranslateService(),
    provideVitralI18nWithNgxTranslate({
      defaultLocale: 'es',
      fallbackLocale: 'en',
    }),
  ],
});`,
            },
          ],
        },
      },
    },
    patterns: {
      documentTitle: 'Catálogo de patterns — Vitral Patterns',
      eyebrow: 'Catálogo',
      title: 'Patterns documentados',
      subtitle:
        'Cada ficha reúne descripción bilingüe, escenarios de fixtures, playground en vivo y snippets copiables.',
      listLabel: 'Lista de patterns documentados',
      emptyTitle: 'Todavía no hay patterns en el catálogo',
      emptyDescription:
        'Los patterns se publicarán aquí a medida que se extraigan con su ficha, escenarios y snippets. Mientras tanto, puedes recorrer la guía de consumo y el laboratorio de plataforma.',
      viewPattern: 'Ver ficha del pattern',
    },
    patternDetail: {
      documentTitleSuffix: 'Vitral Patterns',
      backToCatalog: 'Volver al catálogo',
      playgroundTitle: 'Playground',
      snippetsTitle: 'Snippets',
      noSnippets: 'Este pattern todavía no tiene snippets publicados.',
    },
    lab: {
      documentTitle: 'Laboratorio de plataforma — Vitral Patterns',
      eyebrow: 'Laboratorio',
      title: 'Laboratorio de plataforma',
      subtitle:
        'Ejemplo vivo del playground reutilizable con los escenarios demo compartidos de @vitral/fixtures y los componentes de foundation.',
      notice:
        'Esta página demuestra la plataforma de documentación; no es un pattern público del catálogo.',
      demoTitle: 'Escenarios compartidos',
      preview: {
        title: 'Vista previa del escenario',
        loading: 'Cargando elementos…',
        error: 'No se pudieron cargar los elementos.',
        empty: 'No hay elementos para mostrar.',
        itemCount: '{{count}} elementos en el escenario',
        listLabel: 'Elementos del escenario',
        stateLabel: 'Estado del escenario: {{state}}',
        states: {
          ready: 'Listo',
          loading: 'Cargando',
          error: 'Error',
        },
        statuses: {
          active: 'Activo',
          inactive: 'Inactivo',
          pending: 'Pendiente',
        },
      },
    },
    notFound: {
      documentTitle: 'Página no encontrada — Vitral Patterns',
      eyebrow: 'Error 404',
      title: 'No encontramos esta página',
      description:
        'La ruta solicitada no existe o el pattern aún no está publicado en el catálogo.',
      backHome: 'Volver al inicio',
      backCatalog: 'Ir al catálogo de patterns',
    },
  },
  playground: {
    regionLabel: 'Playground de escenarios',
    scenarioLabel: 'Escenario',
    controlsLegend: 'Controles del escenario',
    previewTitle: 'Vista previa en vivo',
    noScenarios: 'No hay escenarios disponibles para este playground.',
  },
  previews: {
    multiSelect: {
      title: 'Puertos y terminales',
      subtitle:
        'Elegí destinos con búsqueda, teclado y chips removibles; cada cambio queda reflejado en el FormControl.',
      inspectorTitle: 'Inspección en vivo',
      fieldLabel: 'Puertos de destino',
      fieldHelper:
        'Escribí para filtrar por ciudad o terminal. Podés seleccionar más de un destino.',
      emptyDatasetNotice:
        'Este escenario no tiene sitios disponibles; abrí la lista para ver el estado vacío del pattern.',
      selectedTitle: 'Selección actual',
      selectedEmpty: 'Todavía no hay destinos seleccionados.',
      selectedCount: '{{selected}} de {{total}} seleccionados',
      controlTitle: 'Valor del FormControl',
      controlHint: 'El arreglo se actualiza con cada cambio emitido por el pattern.',
      eventsTitle: 'Eventos selectionChange',
      eventsCount: 'Emitidos: {{count}}',
      eventsEmpty: 'Abrí la lista y elegí un destino para ver la actividad.',
      eventEntry: 'Evento #{{index}}',
      statusActive: 'Habilitado',
      statusDisabled: 'Deshabilitado',
      disabledNotice:
        'El control está deshabilitado desde los controles del playground y conserva la selección actual.',
      keyboardTitle: 'Atajos de teclado',
      keyboardNavigate: '↑ ↓ Navegar',
      keyboardSelect: 'Enter Elegir',
      keyboardClose: 'Esc Cerrar',
      keyboardSearch: 'Escribir Buscar',
      datasetNote:
        'Datos de ejemplo: catálogo portuario sintético de @vitral/fixtures; no son datos operativos reales.',
      itemsUnit: 'sitios',
    },
  },
  codeBlock: {
    copyAction: 'Copiar código',
    copyLabel: 'Copiar',
    copiedLabel: 'Copiado',
    copiedMessage: 'Código copiado al portapapeles.',
    errorMessage:
      'No se pudo copiar el código automáticamente. Selecciónalo y cópialo de forma manual.',
  },
};
