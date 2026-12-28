import { Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { VitralI18nService, type VitralLocale } from '@vitral/patterns/i18n';

import { ShowcaseContentService } from './content/showcase-content.service';
import type { SiteContent } from './content/site-content.types';
import type { PatternDoc } from './docs/pattern-doc.model';
import { VITRAL_PATTERN_DOCS } from './docs/pattern-doc.registry';
import { SiteShell } from './shell/site-shell';

function decodePathSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function resolveShowcaseTitle(
  url: string,
  locale: VitralLocale,
  content: SiteContent,
  docs: readonly PatternDoc[],
): string {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';

  if (path === '/') {
    return content.pages.home.documentTitle;
  }

  if (path === '/guia') {
    return content.pages.guide.documentTitle;
  }

  if (path === '/patterns') {
    return content.pages.patterns.documentTitle;
  }

  if (path === '/laboratorio') {
    return content.pages.lab.documentTitle;
  }

  if (path.startsWith('/patterns/')) {
    const rawId = path.slice('/patterns/'.length);
    const id = decodePathSegment(rawId);
    const doc = docs.find((candidate) => candidate.id === id);

    return doc
      ? `${doc.title[locale]} — ${content.pages.patternDetail.documentTitleSuffix}`
      : content.pages.notFound.documentTitle;
  }

  return content.pages.notFound.documentTitle;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteShell],
  template: `
    <app-site-shell>
      <router-outlet />
    </app-site-shell>
  `,
})
export class App {
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly i18n = inject(VitralI18nService);
  private readonly showcaseContent = inject(ShowcaseContentService);
  private readonly docs = inject(VITRAL_PATTERN_DOCS);
  private readonly navigationEnd = toSignal(
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)),
    { initialValue: null },
  );

  constructor() {
    effect(() => {
      const locale = this.i18n.locale();
      const content = this.showcaseContent.content();
      const navigation = this.navigationEnd();
      const url = navigation?.urlAfterRedirects ?? this.router.url;

      if (typeof document !== 'undefined') {
        document.documentElement.lang = locale;
      }

      this.title.setTitle(resolveShowcaseTitle(url, locale, content, this.docs));
    });
  }
}
