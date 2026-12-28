import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';

import { VitralIcon } from '@vitral/patterns/foundation';

import { ShowcaseContentService } from '../content/showcase-content.service';
import type { CodeSnippet } from './pattern-doc.model';

export type CodeBlockState = 'idle' | 'copied' | 'error';

@Component({
  selector: 'app-code-block',
  imports: [VitralIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure
      class="min-w-0 max-w-full overflow-hidden rounded-lg border border-border bg-card text-card-foreground"
    >
      @if (snippet().title; as title) {
        <figcaption
          class="border-b border-border px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
        >
          {{ title }}
        </figcaption>
      }

      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted px-4 py-2">
        <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {{ snippet().language }}
        </span>
        <button
          type="button"
          class="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted disabled:pointer-events-none disabled:opacity-50"
          [attr.aria-label]="content().codeBlock.copyAction"
          [disabled]="copying()"
          (click)="copy()"
        >
          <vitral-icon [name]="state() === 'copied' ? 'check' : 'file'" size="sm" />
          <span>
            {{
              state() === 'copied'
                ? content().codeBlock.copiedLabel
                : content().codeBlock.copyLabel
            }}
          </span>
        </button>
      </div>

      <pre
        class="max-w-full overflow-x-auto p-4 text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        tabindex="0"
      ><code class="select-text font-mono">{{ snippet().code }}</code></pre>

      <p class="sr-only" aria-live="polite" aria-atomic="true">{{ statusMessage() }}</p>

      @if (state() === 'error') {
        <p class="border-t border-destructive bg-muted px-4 py-2 text-sm text-foreground">
          {{ content().codeBlock.errorMessage }}
        </p>
      }
    </figure>
  `,
})
export class CodeBlockComponent {
  private readonly showcaseContent = inject(ShowcaseContentService);

  readonly snippet = input.required<CodeSnippet>();
  readonly state = signal<CodeBlockState>('idle');
  protected readonly copying = signal(false);
  protected readonly content = this.showcaseContent.content;

  protected readonly statusMessage = computed(() => {
    switch (this.state()) {
      case 'copied':
        return this.content().codeBlock.copiedMessage;
      case 'error':
        return this.content().codeBlock.errorMessage;
      default:
        return '';
    }
  });

  protected async copy(): Promise<void> {
    const clipboard = this.readClipboard();

    if (!clipboard || typeof clipboard.writeText !== 'function') {
      this.state.set('error');
      return;
    }

    this.copying.set(true);

    try {
      await clipboard.writeText(this.snippet().code);
      this.state.set('copied');
    } catch {
      this.state.set('error');
    } finally {
      this.copying.set(false);
    }
  }

  private readClipboard(): Clipboard | undefined {
    if (typeof navigator === 'undefined') {
      return undefined;
    }

    try {
      return navigator.clipboard;
    } catch {
      return undefined;
    }
  }
}
