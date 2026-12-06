import { Component, OnDestroy, OnInit, computed, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { AuthService } from '../../core/auth/auth.service';
import { Gql } from '../../core/graphql/gql.service';
import { TranslatePipe } from '../../core/i18n/i18n';
import type {
  MusicVideoSyncOverviewQuery as Result,
  VideoSyncFilter,
} from '../../graphql/generated/graphql';
import { MusicVideoSyncOverviewQuery } from '../../graphql/operations';

type Overview = Result['musicVideoSyncOverview'];

/** How often the overview is read again while videos are being synced, and while that is paused. */
const SYNCING_MS = 5000;
const PAUSED_MS = 20000;

/**
 * How the sync of the music videos with their songs goes: whether an extension does it by itself (ULTIMATE inSYNC) and
 * how far it got, or, without one, how many are left to sync by hand. Each count lists its videos.
 */
@Component({
  selector: 'app-video-sync-status',
  imports: [RouterLink, HlmButtonImports, HlmCardImports, HlmProgressImports, TranslatePipe],
  template: `
    @if (overview(); as o) {
      @if (o.total > 0) {
        <section hlmCard class="mb-4" data-tour="videos-sync">
          <div hlmCardHeader>
            <h2 hlmCardTitle>ULTIMATE inSYNC</h2>
            <p hlmCardDescription>
              @if (o.failing) {
                {{
                  'videos.insync.failing' | t: { name: o.extensionName ?? 'Ultimate Cloud Plus' }
                }}
              } @else if (!o.available) {
                {{ 'videos.insync.missing' | t }}
              } @else if (o.extensionName) {
                {{ 'videos.insync.by' | t: { name: o.extensionName } }}
              } @else {
                {{ 'videos.insync.on' | t }}
              }
            </p>
          </div>
          <div hlmCardContent class="grid gap-3">
            @if (percent() !== null) {
              <div class="grid gap-1">
                <p class="text-sm" role="status">
                  {{ 'videos.insync.progress' | t: { percent: percent()! } }}
                </p>
                <hlm-progress [value]="percent()!" class="h-2"
                  ><hlm-progress-indicator
                /></hlm-progress>
              </div>
            }
            @if (o.available && o.paused && o.syncing > 0) {
              <p class="text-sm text-amber-600 dark:text-amber-400">
                {{ 'videos.insync.paused' | t }}
              </p>
            }
            @if (!o.available && o.unsynced > 0) {
              <p class="text-sm">
                {{ (canSync() ? 'videos.insync.byHand' : 'videos.insync.askManager') | t }}
              </p>
            }
            <div class="flex flex-wrap items-center gap-2">
              <button
                hlmBtn
                size="sm"
                variant="outline"
                type="button"
                (click)="pick.emit('SYNCED')"
              >
                {{ 'videos.insync.count.SYNCED' | t: { count: o.synced } }}
                @if (o.manual > 0) {
                  <span class="text-muted-foreground">
                    ({{ 'videos.insync.manual' | t: { count: o.manual } }})
                  </span>
                }
              </button>
              @if (o.available) {
                <button
                  hlmBtn
                  size="sm"
                  variant="outline"
                  type="button"
                  (click)="pick.emit('SYNCING')"
                >
                  {{ 'videos.insync.count.SYNCING' | t: { count: o.syncing } }}
                </button>
              } @else {
                <button
                  hlmBtn
                  size="sm"
                  variant="outline"
                  type="button"
                  (click)="pick.emit('UNSYNCED')"
                >
                  {{ 'videos.insync.count.UNSYNCED' | t: { count: o.unsynced } }}
                </button>
              }
              <button
                hlmBtn
                size="sm"
                variant="outline"
                type="button"
                (click)="pick.emit('NOT_SYNCABLE')"
              >
                {{ 'videos.insync.count.NOT_SYNCABLE' | t: { count: o.notSyncable } }}
              </button>
              @if (!o.available && !o.failing && auth.isAdmin()) {
                <a
                  class="text-sm underline underline-offset-2"
                  routerLink="/extensions"
                  [queryParams]="{ install: 'ultimate-cloud-plus' }"
                  >{{ 'videos.insync.install' | t }}</a
                >
              }
            </div>
            @if (o.notSyncable > 0) {
              <p class="text-xs text-muted-foreground">{{ 'videos.insync.notSyncableHelp' | t }}</p>
            }
          </div>
        </section>
      }
    }
  `,
})
export class VideoSyncStatus implements OnInit, OnDestroy {
  protected readonly auth = inject(AuthService);
  private readonly gql = inject(Gql);

  /** A count was pressed: list those videos. */
  readonly pick = output<VideoSyncFilter>();
  /** Whether an extension syncs videos by itself. */
  readonly availability = output<boolean>();
  /** Videos changed state since the last time it was read. */
  readonly moved = output<void>();

  protected readonly overview = signal<Overview | null>(null);
  protected readonly percent = computed(() => {
    const progress = this.overview()?.progress;
    // Down, so it only says 100 when nothing is left.
    return progress === null || progress === undefined ? null : Math.floor(progress * 100);
  });

  private timer: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;

  protected canSync(): boolean {
    return this.auth.can('MANAGE_LIBRARIES') || this.auth.can('EDIT_METADATA');
  }

  ngOnInit(): void {
    void this.refresh();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stop();
  }

  async refresh(): Promise<void> {
    this.stop();
    try {
      const next = (await this.gql.query(MusicVideoSyncOverviewQuery)).musicVideoSyncOverview;
      if (this.destroyed) return;
      const before = this.overview();
      this.overview.set(next);
      this.availability.emit(next.available);
      if (before && this.counts(before) !== this.counts(next)) this.moved.emit();
    } catch {
      // The list says what went wrong; this block just keeps what it had.
    }
    const o = this.overview();
    if (!this.destroyed && o && o.syncing > 0)
      this.timer = setTimeout(() => void this.refresh(), o.paused ? PAUSED_MS : SYNCING_MS);
  }

  private stop(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private counts(o: Overview): string {
    return `${o.total}|${o.synced}|${o.syncing}|${o.unsynced}|${o.notSyncable}`;
  }
}
