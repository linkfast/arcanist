import { Component, computed, effect, inject, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type { FrontendFieldsFragment as Frontend } from '../../graphql/generated/graphql';
import { BytesPipe } from '../../shared/format';

/** How often the list is read again while a pack downloads. */
const POLL_MS = 2000;

/**
 * The packs a web player declares (files it can use but does not carry): whether this server keeps them, and keeping,
 * updating or deleting the copy. Kept, the players get them from here instead of from their source.
 */
@Component({
  selector: 'app-frontend-packs',
  imports: [HlmButtonImports, TranslatePipe],
  providers: [BytesPipe],
  template: `
    @for (pack of frontend().packs ?? []; track pack.id) {
      <div
        class="mt-2 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs"
      >
        <div class="min-w-0">
          <p class="font-medium">{{ pack.name }}</p>
          @if (pack.description) {
            <p class="text-muted-foreground">{{ pack.description }}</p>
          }
          <p class="break-all text-muted-foreground">
            {{ 'extensions.players.packs.source' | t }}: {{ pack.url }}
          </p>
          <p role="status">
            @switch (pack.state) {
              @case ('DOWNLOADING') {
                {{
                  'extensions.players.packs.downloading'
                    | t
                      : {
                          done: pack.files,
                          total: pack.totalFiles,
                          bytes: size(pack.bytes),
                          totalBytes: size(pack.totalBytes),
                        }
                }}
              }
              @case ('STORED') {
                {{
                  'extensions.players.packs.stored'
                    | t: { total: pack.totalFiles, bytes: size(pack.totalBytes) }
                }}
              }
              @case ('NOT_STORED') {
                {{ 'extensions.players.packs.notStored' | t }}
              }
            }
          </p>
          @if (pack.error) {
            <p role="alert" class="text-destructive">
              {{ 'extensions.players.packs.failed' | t: { error: reason(pack.error) } }}
            </p>
          }
        </div>
        <div class="flex gap-2">
          @if (pack.state !== 'DOWNLOADING') {
            <button
              hlmBtn
              variant="outline"
              size="sm"
              type="button"
              [disabled]="busy()"
              (click)="store.emit(pack.id)"
            >
              {{
                (pack.state === 'STORED'
                  ? 'extensions.players.packs.update'
                  : 'extensions.players.packs.keep'
                ) | t
              }}
            </button>
          }
          @if (pack.state === 'DOWNLOADING' || pack.state === 'STORED') {
            <button
              hlmBtn
              variant="outline"
              size="sm"
              type="button"
              [disabled]="busy()"
              (click)="remove.emit(pack.id)"
            >
              {{
                (pack.state === 'STORED'
                  ? 'extensions.players.packs.remove'
                  : 'extensions.players.packs.stop'
                ) | t
              }}
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class FrontendPacks {
  private readonly i18n = inject(I18n);
  private readonly bytes = inject(BytesPipe);

  readonly frontend = input.required<Frontend>();
  readonly busy = input(false);
  readonly store = output<string>();
  readonly remove = output<string>();
  /** Something is downloading: read the players again. */
  readonly poll = output<void>();

  private readonly downloading = computed(() =>
    (this.frontend().packs ?? []).some((pack) => pack.state === 'DOWNLOADING'),
  );

  constructor() {
    effect((onCleanup) => {
      if (!this.downloading()) return;
      // An interval, not one timer per reading: a reading with no news is the same object, and nothing would ask again.
      const timer = setInterval(() => this.poll.emit(), POLL_MS);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected size(value: unknown): string {
    return this.bytes.transform(Number(value));
  }

  protected reason(code: string): string {
    return this.i18n.error(code);
  }
}
