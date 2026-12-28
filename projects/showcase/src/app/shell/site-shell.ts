import { Component, DestroyRef, ElementRef, computed, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

import { VitralIcon } from '@vitral/patterns/foundation';
import { VitralI18nService, type VitralLocale } from '@vitral/patterns/i18n';

import { ShowcaseContentService } from '../content/showcase-content.service';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-site-shell',
  imports: [RouterLink, RouterLinkActive, VitralIcon],
  template: `
    <a
      class="sr-only rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      href="#main-content"
      (click)="skipToMain($event)"
    >
      {{ content().shell.skipToContent }}
    </a>

    <div class="flex min-h-screen flex-col bg-background text-foreground">
      <header class="border-b border-border bg-card text-card-foreground">
        <div
          class="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6"
        >
          <a
            class="flex min-w-0 items-baseline gap-2 rounded-md text-lg font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            routerLink="/"
            [attr.aria-label]="content().shell.brandName + ' ' + content().shell.brandSuffix"
          >
            <span>{{ content().shell.brandName }}</span>
            <span class="text-sm font-medium text-muted-foreground">
              {{ content().shell.brandSuffix }}
            </span>
          </a>

          <nav
            class="order-3 w-full min-w-0 sm:order-2 sm:w-auto"
            [attr.aria-label]="content().shell.primaryNavLabel"
          >
            <ul class="flex flex-wrap items-center gap-x-4 gap-y-2">
              @for (item of navItems(); track item.path) {
                <li>
                  <a
                    class="rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    [routerLink]="item.path"
                    routerLinkActive="text-primary"
                    [routerLinkActiveOptions]="{ exact: item.exact }"
                    ariaCurrentWhenActive="page"
                  >
                    {{ item.label }}
                  </a>
                </li>
              }
            </ul>
          </nav>

          <div class="order-2 flex flex-wrap items-center justify-end gap-2 sm:order-3">
            <div
              class="flex items-center gap-1"
              role="group"
              [attr.aria-label]="content().shell.localeLabel"
            >
              <button
                type="button"
                class="rounded-md border border-input px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                [attr.aria-label]="content().shell.localeNames.es"
                [attr.aria-pressed]="locale() === 'es'"
                (click)="setLocale('es')"
              >
                ES
              </button>
              <button
                type="button"
                class="rounded-md border border-input px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                [attr.aria-label]="content().shell.localeNames.en"
                [attr.aria-pressed]="locale() === 'en'"
                (click)="setLocale('en')"
              >
                EN
              </button>
            </div>

            <button
              type="button"
              class="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              [attr.aria-label]="content().shell.themeToggle"
              [attr.aria-pressed]="theme.isDark()"
              (click)="theme.toggle()"
            >
              <vitral-icon [name]="theme.isDark() ? 'sun' : 'moon'" size="sm" />
              <span>{{ content().shell.themeToggle }}</span>
            </button>
          </div>
        </div>
      </header>

      <main
        #mainContent
        id="main-content"
        tabindex="-1"
        class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-6 sm:py-10"
        [attr.aria-label]="content().shell.mainLabel"
      >
        <ng-content />
      </main>

      <footer class="border-t border-border bg-card text-card-foreground">
        <div class="mx-auto w-full max-w-5xl px-4 py-6 text-sm text-muted-foreground sm:px-6">
          {{ content().shell.footer }}
        </div>
      </footer>
    </div>
  `,
})
export class SiteShell {
  private readonly router = inject(Router);
  private readonly i18n = inject(VitralI18nService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly mainContent = viewChild.required<ElementRef<HTMLElement>>('mainContent');

  protected readonly content = inject(ShowcaseContentService).content;
  protected readonly locale = this.i18n.locale;
  protected readonly theme = inject(ThemeService);

  protected readonly navItems = computed(() => {
    const nav = this.content().shell.nav;

    return [
      { path: '/', label: nav.home, exact: true },
      { path: '/guia', label: nav.guide, exact: true },
      { path: '/patterns', label: nav.patterns, exact: false },
      { path: '/laboratorio', label: nav.lab, exact: true },
    ];
  });

  private hasCompletedInitialNavigation = this.router.navigated;

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (!this.hasCompletedInitialNavigation) {
          this.hasCompletedInitialNavigation = true;
          return;
        }

        this.focusMain();
      });
  }

  protected setLocale(locale: VitralLocale): void {
    this.i18n.setLocale(locale);
  }

  protected skipToMain(event: Event): void {
    event.preventDefault();
    this.focusMain();
  }

  private focusMain(): void {
    this.mainContent().nativeElement.focus();
  }
}
