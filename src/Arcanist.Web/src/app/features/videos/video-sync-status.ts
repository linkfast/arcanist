import { Component, OnDestroy, OnInit, computed, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { ApiError } from '../../core/api/rest';
import { AuthService } from '../../core/auth/auth.service';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type {
  MusicVideoSyncOverviewQuery as Result,
  VideoSyncFilter,
} from '../../graphql/generated/graphql';
import {
  MusicVideoSyncOverviewQuery,
  RetryMusicVideoSyncMutation,
  SkipMusicVideoSyncMutation,
} from '../../graphql/operations';
import { DurationPipe, RelativeTimePipe } from '../../shared/format';

type Overview = Result['musicVideoSyncOverview'];
export type VideoSyncQueueState = Result['musicVideoSyncQueue'];
export type VideoSyncProblemState = VideoSyncQueueState['problems'][number];

/** How often the overview is read again while videos are being synced, and while that is paused. */
const SYNCING_MS = 5000;
const PAUSED_MS = 20000;
/** And while one is being synced right now, to follow its progress. */
const WORKING_MS = 2000;
/** Seconds without advancing before the panel says it looks stuck. */
const IDLE_SECONDS = 30;

/**
 * How the sync of the music videos with their songs goes: whether an extension does it by itself (ULTIMATE inSYNC) and
 * how far it got, or, without one, how many are left to sync by hand. Each count lists its videos. It shows the video
 * being synced right now, and those that could not be (hung, crashed, unreadable), which can be tried again.
 */
@Component({
  selector: 'app-video-sync-status',
  imports: [
    RouterLink,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmProgressImports,
    TranslatePipe,
    DurationPipe,
    RelativeTimePipe,
  ],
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
            @if (current(); as job) {
              <div class="grid gap-2 rounded-lg border p-3">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div class="min-w-0">
                    <p class="truncate text-sm font-medium">
                      {{ job.title }}
                      @if (job.artist) {
                        <span class="text-muted-foreground">— {{ job.artist }}</span>
                      }
                    </p>
                    <p class="text-xs text-muted-foreground">
                      {{ 'videos.insync.stage.' + job.stage | t }} ·
                      {{ 'videos.insync.elapsed' | t: { time: (elapsed() | duration) } }}
                    </p>
                  </div>
                  @if (canSync()) {
                    <button
                      hlmBtn
                      size="sm"
                      variant="outline"
                      type="button"
                      [disabled]="busy()"
                      (click)="skip(job.videoId)"
                    >
                      {{ 'videos.insync.skip' | t }}
                    </button>
                  }
                </div>
                <div class="flex items-center gap-2">
                  <hlm-progress [value]="jobPercent()" class="h-2 flex-1"
                    ><hlm-progress-indicator
                  /></hlm-progress>
                  <span class="text-xs tabular-nums">{{ jobPercent() }} %</span>
                </div>
                @if (job.idleSeconds >= idleSeconds) {
                  <p class="text-xs text-amber-600 dark:text-amber-400" role="status">
                    {{ 'videos.insync.idle' | t: { seconds: job.idleSeconds } }}
                  </p>
                }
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
              @if (o.problems > 0) {
                <button
                  hlmBtn
                  size="sm"
                  variant="outline"
                  type="button"
                  class="text-amber-600 dark:text-amber-400"
                  (click)="pick.emit('PROBLEMS')"
                >
                  {{ 'videos.insync.count.PROBLEMS' | t: { count: o.problems } }}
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
            @if (o.available && problems().length > 0) {
              <div class="grid gap-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-sm font-medium">{{ 'videos.insync.problems' | t }}</h3>
                  @if (canSync()) {
                    <button
                      hlmBtn
                      size="sm"
                      variant="outline"
                      type="button"
                      [disabled]="busy()"
                      (click)="retry(null)"
                    >
                      {{ 'videos.insync.retryAll' | t }}
                    </button>
                  }
                </div>
                <ul class="grid max-h-72 gap-2 overflow-y-auto">
                  @for (item of problems(); track item.videoId) {
                    <li
                      class="flex flex-wrap items-start justify-between gap-2 rounded-lg border p-3"
                    >
                      <div class="grid min-w-0 flex-1 gap-1">
                        <p class="truncate text-sm">
                          {{ item.title }}
                          @if (item.artist) {
                            <span class="text-muted-foreground">— {{ item.artist }}</span>
                          }
                        </p>
                        <div
                          class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
                        >
                          <span hlmBadge variant="secondary">
                            {{ 'videos.insync.problem.' + item.problem | t }}
                          </span>
                          <span>{{ 'videos.insync.attempts' | t: { count: item.attempts } }}</span>
                          <span>{{ item.failedAt | relativeTime }}</span>
                          <span>
                            @if (item.retryAt) {
                              {{
                                'videos.insync.retryAt' | t: { when: (item.retryAt | relativeTime) }
                              }}
                            } @else {
                              {{ 'videos.insync.waitsForYou' | t }}
                            }
                          </span>
                        </div>
                        @if (item.message) {
                          <p class="font-mono text-xs text-muted-foreground">{{ item.message }}</p>
                        }
                      </div>
                      @if (canSync()) {
                        <button
                          hlmBtn
                          size="sm"
                          variant="outline"
                          type="button"
                          [disabled]="busy()"
                          (click)="retry(item.videoId)"
                        >
                          {{ 'videos.insync.retry' | t }}
                        </button>
                      }
                    </li>
                  }
                </ul>
              </div>
            }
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
  private readonly i18n = inject(I18n);

  /** A count was pressed: list those videos. */
  readonly pick = output<VideoSyncFilter>();
  /** Whether an extension syncs videos by itself. */
  readonly availability = output<boolean>();
  /** Videos changed state since the last time it was read. */
  readonly moved = output<void>();
  /** The video being synced now and those with problems, for the list to say so. */
  readonly queueRead = output<VideoSyncQueueState>();

  protected readonly overview = signal<Overview | null>(null);
  protected readonly percent = computed(() => {
    const progress = this.overview()?.progress;
    // Down, so it only says 100 when nothing is left.
    return progress === null || progress === undefined ? null : Math.floor(progress * 100);
  });

  private readonly queue = signal<VideoSyncQueueState | null>(null);
  protected readonly current = computed(() => this.queue()?.current ?? null);
  protected readonly problems = computed(() => this.queue()?.problems ?? []);
  protected readonly jobPercent = computed(() => Math.floor((this.current()?.progress ?? 0) * 100));
  protected readonly elapsed = signal(0);
  protected readonly busy = signal(false);
  protected readonly idleSeconds = IDLE_SECONDS;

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
      const read = await this.gql.query(MusicVideoSyncOverviewQuery);
      const next = read.musicVideoSyncOverview;
      if (this.destroyed) return;
      const job = read.musicVideoSyncQueue.current;
      this.queue.set(read.musicVideoSyncQueue);
      this.elapsed.set(job ? Math.max(0, Date.now() - new Date(job.startedAt).getTime()) : 0);
      this.queueRead.emit(read.musicVideoSyncQueue);
      const before = this.overview();
      this.overview.set(next);
      this.availability.emit(next.available);
      if (before && this.counts(before) !== this.counts(next)) this.moved.emit();
    } catch {
      // The list says what went wrong; this block just keeps what it had.
    }
    const o = this.overview();
    if (this.destroyed || !o) return;
    // Those waiting to be tried again start by themselves: the card notices.
    const waiting = this.problems().some((p) => p.retryAt);
    const delay = this.current()
      ? WORKING_MS
      : o.syncing > 0
        ? o.paused
          ? PAUSED_MS
          : SYNCING_MS
        : waiting
          ? PAUSED_MS
          : null;
    if (delay !== null) this.timer = setTimeout(() => void this.refresh(), delay);
  }

  protected async retry(videoId: string | null): Promise<void> {
    await this.act(async () => {
      const { retryMusicVideoSync } = await this.gql.mutate(RetryMusicVideoSyncMutation, {
        videoId,
      });
      toast.success(this.i18n.t('videos.insync.retrying', { count: retryMusicVideoSync }));
    });
  }

  protected async skip(id: string): Promise<void> {
    await this.act(async () => {
      await this.gql.mutate(SkipMusicVideoSyncMutation, { id });
      toast.success(this.i18n.t('videos.insync.skipped'));
    });
  }

  private async act(change: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    try {
      await change();
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    }
    this.busy.set(false);
    await this.refresh();
  }

  private stop(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private counts(o: Overview): string {
    return `${o.total}|${o.synced}|${o.syncing}|${o.unsynced}|${o.notSyncable}|${o.problems}`;
  }
}
