import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSwitchImports } from '@spartan-ng/helm/switch';
import { ApiError } from '../../core/api/rest';
import { AuthService } from '../../core/auth/auth.service';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type {
  AiTrackSearchQuery as SearchResult,
  MusicVideoLyricsQuery as LyricsResult,
  MusicVideoQuery,
  UploadVideosToMyCloudMutation as UploadResult,
  VideoAudioMode,
} from '../../graphql/generated/graphql';
import {
  AiTrackSearchQuery,
  DeleteMusicVideoMutation,
  LinkMusicVideoMutation,
  MusicVideoLyricsQuery,
  MyCloudVideoSupportQuery,
  MyCloudVideoUploadsQuery,
  UploadVideosToMyCloudMutation,
  MusicVideoQuery as VideoQuery,
  RealignMusicVideoMutation,
  SetMusicVideoLiveMutation,
  UnlockMusicVideoMutation,
} from '../../graphql/operations';
import { DurationPipe } from '../../shared/format';
import { ManualSync } from './manual-sync';
import { VideoTimeline } from './video-timeline';

type Video = MusicVideoQuery['musicVideo'];
type CloudUpload = UploadResult['uploadVideosToMyCloud'][number];
type Song = SearchResult['tracks']['items'][number];

/** How long the notice of a video that is not synced stays. */
const NOTICE_MS = 7000;

/**
 * A music video: plays it with its song's audio or its own (switching keeps the position: both have the same
 * timeline), shows where each audio plays, and lets managers link it to a song, mark it live, sync it (again, or by
 * hand) or delete it.
 */
@Component({
  selector: 'app-video-detail',
  imports: [
    FormsModule,
    HlmBadgeImports,
    HlmButtonImports,
    HlmInputImports,
    HlmSwitchImports,
    TranslatePipe,
    DurationPipe,
    ManualSync,
    VideoTimeline,
  ],
  template: `
    @if (video(); as v) {
      <div class="grid gap-4">
        <div class="relative">
          <video
            #player
            class="aspect-video w-full rounded-lg bg-black"
            controls
            preload="metadata"
            [src]="source()"
            (timeupdate)="position.set(player.currentTime * 1000)"
            (loadedmetadata)="resume()"
          ></video>
          @if (showLyrics() && currentLine(); as line) {
            <p
              class="pointer-events-none absolute inset-x-4 bottom-14 mx-auto w-fit rounded-md bg-black/65 px-3 py-1 text-center text-lg font-semibold text-white"
              aria-live="polite"
            >
              {{ line }}
            </p>
          }
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm text-muted-foreground">{{ 'videos.audio.label' | t }}</span>
          <button
            hlmBtn
            size="sm"
            type="button"
            [variant]="audio() === 'TRACK' ? 'default' : 'outline'"
            [disabled]="v.sync !== 'READY'"
            (click)="switchAudio('TRACK')"
          >
            {{ 'videos.audio.TRACK' | t }}
          </button>
          <button
            hlmBtn
            size="sm"
            type="button"
            [variant]="audio() === 'VIDEO' ? 'default' : 'outline'"
            (click)="switchAudio('VIDEO')"
          >
            {{ 'videos.audio.VIDEO' | t }}
          </button>
          <span hlmBadge variant="secondary">
            {{ 'videos.sync.' + (v.syncMethod === 'MANUAL' ? 'MANUAL' : v.sync) | t }}
          </span>
          @if (v.coverage !== null && v.coverage !== undefined) {
            <span class="text-xs text-muted-foreground">
              {{ 'videos.coverage' | t: { percent: percent(v.coverage) } }}
            </span>
          }
        </div>

        @if (notice(); as key) {
          <p class="rounded-md border bg-muted px-3 py-2 text-sm" role="status">{{ key | t }}</p>
        }

        @if (v.segments?.length) {
          <div class="grid gap-1">
            <app-video-timeline
              [segments]="v.segments!"
              [durationMs]="v.durationMs"
              [positionMs]="position()"
              [lyricsMs]="lyricsStarts()"
              (seek)="seekTo($event)"
            />
            <p class="text-xs text-muted-foreground">{{ 'videos.timelineHelp' | t }}</p>
          </div>
        }

        @if (lyrics(); as l) {
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <span class="text-muted-foreground">{{ 'videos.lyrics.label' | t }}</span>
            <span>{{ 'videos.lyrics.' + l.sync | t }}</span>
            @if (!l.lines && l.pending) {
              <span class="text-xs text-muted-foreground">{{ 'videos.lyrics.pending' | t }}</span>
            }
            @if (l.lines) {
              <label class="ml-auto flex items-center gap-2 text-xs">
                <hlm-switch [checked]="showLyrics()" (checkedChange)="showLyrics.set($event)" />
                {{ 'videos.lyrics.show' | t }}
              </label>
            }
          </div>
        }

        <div class="flex items-center gap-3 rounded-lg border p-3">
          @if (v.song; as song) {
            @if (song.artworkId) {
              <img
                class="size-14 shrink-0 rounded object-cover"
                [src]="'/rest/v1/artwork/' + song.artworkId + '?size=128'"
                alt=""
              />
            } @else {
              <div class="size-14 shrink-0 rounded bg-muted"></div>
            }
            <div class="grid min-w-0 gap-0.5 text-sm">
              <span class="text-xs text-muted-foreground">{{ 'videos.song.label' | t }}</span>
              <span class="truncate font-medium">{{ song.title }}</span>
              <span class="truncate text-muted-foreground">
                {{ song.artist ?? ('videos.unknownArtist' | t) }} · {{ song.album }}
                @if (song.year) {
                  ({{ song.year }})
                }
                · {{ song.durationMs | duration }}
              </span>
            </div>
          } @else {
            <div class="grid gap-0.5 text-sm">
              <span class="text-xs text-muted-foreground">{{ 'videos.song.label' | t }}</span>
              <span class="text-muted-foreground">{{ 'videos.song.none' | t }}</span>
            </div>
          }
        </div>

        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt class="text-muted-foreground">{{ 'videos.song.file' | t }}</dt>
          <dd class="min-w-0">
            {{ v.title }}
            @if (v.artist) {
              · {{ v.artist }}
            }
          </dd>
          <dt class="text-muted-foreground">{{ 'videos.duration' | t }}</dt>
          <dd>{{ v.durationMs | duration }}</dd>
          @if (v.width && v.height) {
            <dt class="text-muted-foreground">{{ 'videos.size' | t }}</dt>
            <dd>{{ v.width }}×{{ v.height }}</dd>
          }
          @if (v.path) {
            <dt class="text-muted-foreground">{{ 'videos.path' | t }}</dt>
            <dd class="font-mono text-xs">{{ v.path }}</dd>
          }
          <dt class="text-muted-foreground">{{ 'videos.link.label' | t }}</dt>
          <dd>
            @if (v.linkMethod) {
              {{ 'videos.link.' + v.linkMethod | t }}
            } @else {
              {{ 'videos.link.none' | t }}
            }
            @if (v.linkLocked) {
              <span hlmBadge variant="outline" class="ml-1">{{ 'videos.link.locked' | t }}</span>
            }
          </dd>
        </dl>

        @if (canSendToCloud()) {
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <button
              hlmBtn
              size="sm"
              variant="outline"
              type="button"
              [disabled]="sending()"
              (click)="sendToMyCloud()"
            >
              {{ 'videos.cloud.send' | t }}
            </button>
            @if (cloudUpload(); as upload) {
              <span hlmBadge [variant]="upload.status === 'FAILED' ? 'destructive' : 'secondary'">
                {{ 'videos.cloud.status.' + upload.status | t }}
              </span>
              @if (upload.errorCode) {
                <span class="text-xs text-destructive">{{ cloudError(upload.errorCode) }}</span>
              }
            }
          </div>
        }

        @if (v.canManage) {
          <div class="grid gap-3 rounded-lg border p-3">
            <label class="flex items-center gap-2 text-sm">
              <hlm-switch [checked]="v.isLive" (checkedChange)="setLive($event)" />
              {{ 'videos.live' | t }}
            </label>

            <form class="flex gap-2" (ngSubmit)="search()">
              <input
                hlmInput
                name="search"
                class="min-w-0 flex-1"
                [(ngModel)]="query"
                [placeholder]="'videos.link.search' | t"
              />
              <button hlmBtn variant="outline" type="submit">{{ 'videos.link.find' | t }}</button>
            </form>
            @if (songs().length) {
              <ul class="grid gap-1 text-sm">
                @for (song of songs(); track song.id) {
                  <li>
                    <button
                      type="button"
                      class="w-full rounded-md px-2 py-1 text-left hover:bg-accent"
                      (click)="link(song.id)"
                    >
                      <span class="font-medium">{{ song.title }}</span>
                      <span class="text-muted-foreground">
                        · {{ artistsOf(song) }} · {{ song.album.title }} ·
                        {{ song.durationMs | duration }}</span
                      >
                    </button>
                  </li>
                }
              </ul>
            }

            <div class="flex flex-wrap gap-2">
              @if (v.trackId) {
                <button hlmBtn size="sm" variant="outline" type="button" (click)="link(null)">
                  {{ 'videos.link.remove' | t }}
                </button>
              }
              @if (v.linkLocked) {
                <button hlmBtn size="sm" variant="outline" type="button" (click)="unlock()">
                  {{ 'videos.link.automatic' | t }}
                </button>
              }
              @if (v.trackId && autoSync() && v.syncMethod !== 'MANUAL') {
                <button hlmBtn size="sm" variant="outline" type="button" (click)="realign()">
                  {{ 'videos.realign' | t }}
                </button>
              }
              @if (v.song) {
                <button
                  hlmBtn
                  size="sm"
                  variant="outline"
                  type="button"
                  [attr.aria-expanded]="adjusting()"
                  (click)="adjusting.set(!adjusting())"
                >
                  {{ 'videos.manual.title' | t }}
                </button>
              }
              @if (canDelete()) {
                <button hlmBtn size="sm" variant="destructive" type="button" (click)="remove()">
                  {{ 'videos.delete' | t }}
                </button>
              }
            </div>

            @if (adjusting() && v.song; as song) {
              <app-manual-sync
                [videoId]="v.id"
                [videoUrl]="v.videoAudioUrl"
                [songId]="song.id"
                [songDurationMs]="song.durationMs"
                [current]="v.manualOffsetMs ?? null"
                (started)="player.pause()"
                (saved)="synced()"
              />
            }
          </div>
        }
      </div>
    }
  `,
})
export class VideoDetail implements OnInit, OnDestroy {
  private readonly gql = inject(Gql);
  private readonly i18n = inject(I18n);
  private readonly auth = inject(AuthService);

  readonly videoId = input.required<string>();
  /** The video as it is now, after a change or when its alignment finished. */
  readonly changed = output<Video>();
  readonly deleted = output<void>();

  /** While it is waiting to be aligned, it is read again every few seconds. */
  private poll: ReturnType<typeof setInterval> | null = null;
  /**
   * The URLs played, kept while the song is the same: every read signs them again, and a new address would restart
   * the video.
   */
  private readonly streams = signal<{ track: string; video: string; mix: string } | null>(null);

  private readonly player = viewChild<ElementRef<HTMLVideoElement>>('player');

  protected readonly video = signal<Video | null>(null);
  protected readonly audio = signal<VideoAudioMode>('TRACK');
  protected readonly position = signal(0);
  protected readonly songs = signal<Song[]>([]);
  protected query = '';
  private resumeAt: { time: number; playing: boolean } | null = null;

  protected readonly canDelete = computed(() => this.auth.can('DELETE_TRACKS'));

  /** An extension that syncs videos by itself is running on the server. */
  protected readonly autoSync = signal(false);
  /** Why the video is not synced, shown for a few seconds (the i18n key). */
  protected readonly notice = signal<string | null>(null);
  protected readonly adjusting = signal(false);
  private noticeTimer: ReturnType<typeof setTimeout> | null = null;

  /** The server sends videos to Ultimate Cloud (Ultimate Cloud Plus) and the user may download. */
  protected readonly canSendToCloud = signal(false);
  /** The user's latest upload of this video to their own Ultimate Cloud. */
  protected readonly cloudUpload = signal<CloudUpload | null>(null);
  protected readonly sending = computed(() => {
    const status = this.cloudUpload()?.status;
    return status === 'QUEUED' || status === 'UPLOADING';
  });
  private cloudPoll: ReturnType<typeof setTimeout> | null = null;

  /** Its lyrics on its own timeline (servers with VIDEO_LYRICS), read again while their timing is worked out. */
  protected readonly lyrics = signal<LyricsResult['musicVideoLyrics'] | null>(null);
  protected readonly showLyrics = signal(true);
  private lyricsPoll: ReturnType<typeof setTimeout> | null = null;
  protected readonly lyricsStarts = computed(
    () =>
      this.lyrics()
        ?.lines?.filter((l) => l.text)
        .map((l) => l.startMs) ?? [],
  );
  /** The line being sung, if any (nothing over the scenes without the song). */
  protected readonly currentLine = computed(() => {
    const ms = this.position();
    return this.lyrics()?.lines?.find((l) => ms >= l.startMs && ms < l.endMs)?.text || null;
  });

  protected readonly source = computed(() => {
    const streams = this.streams();
    if (!streams) return '';
    return this.audio() === 'TRACK' ? streams.track : streams.video;
  });

  async ngOnInit(): Promise<void> {
    const info = (await this.gql.query(MyCloudVideoSupportQuery)).serverInfo;
    this.autoSync.set(info.features.includes('VIDEO_AUTO_SYNC'));
    await this.load();
    if (this.auth.can('DOWNLOAD') && info.features.includes('MY_CLOUD_VIDEO_UPLOADS'))
      await this.loadCloudSupport();
  }

  /** Says for a few seconds why a video with a song does not play with it. */
  private tellIfNotSynced(v: Video): void {
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
    this.noticeTimer = null;
    if (!v.song || v.sync === 'READY') {
      this.notice.set(null);
      return;
    }
    this.notice.set('videos.notice.' + (this.autoSync() ? v.sync : 'noExtension'));
    this.noticeTimer = setTimeout(() => this.notice.set(null), NOTICE_MS);
  }

  /** A manual sync was saved or removed: the mix is another one. */
  protected async synced(): Promise<void> {
    this.adjusting.set(false);
    await this.load();
  }

  private async loadCloudSupport(): Promise<void> {
    this.canSendToCloud.set(true);
    await this.loadCloudUpload();
  }

  /** Read again every few seconds while it is on its way. */
  private async loadCloudUpload(): Promise<void> {
    if (this.cloudPoll) clearTimeout(this.cloudPoll);
    this.cloudPoll = null;
    const items = (await this.gql.query(MyCloudVideoUploadsQuery)).myUploads.items;
    this.cloudUpload.set(items.find((u) => u.videoId === this.videoId()) ?? null);
    if (this.sending()) this.cloudPoll = setTimeout(() => void this.loadCloudUpload(), 4000);
  }

  protected async sendToMyCloud(): Promise<void> {
    try {
      const result = await this.gql.mutate(UploadVideosToMyCloudMutation, {
        input: { videoIds: [this.videoId()] },
      });
      this.cloudUpload.set(result.uploadVideosToMyCloud[0] ?? null);
      await this.loadCloudUpload();
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    }
  }

  protected cloudError(code: string): string {
    return this.i18n.error(code);
  }

  ngOnDestroy(): void {
    this.stopPolling();
    if (this.lyricsPoll) clearTimeout(this.lyricsPoll);
    if (this.cloudPoll) clearTimeout(this.cloudPoll);
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
  }

  private async loadLyrics(tries = 0): Promise<void> {
    if (this.lyricsPoll) clearTimeout(this.lyricsPoll);
    this.lyricsPoll = null;
    try {
      const result = (await this.gql.query(MusicVideoLyricsQuery, { id: this.videoId() }))
        .musicVideoLyrics;
      this.lyrics.set(result);
      if (!result.lines && result.pending && tries < 30)
        this.lyricsPoll = setTimeout(() => void this.loadLyrics(tries + 1), 20_000);
    } catch {
      // A server without them (or a video without a song): no lyrics.
      this.lyrics.set(null);
    }
  }

  protected percent(value: number): number {
    return Math.round(value * 100);
  }

  /** Same timeline in both: the new source starts where the old one was, playing if it was. */
  protected switchAudio(mode: VideoAudioMode): void {
    const element = this.player()?.nativeElement;
    if (element) this.resumeAt = { time: element.currentTime, playing: !element.paused };
    this.audio.set(mode);
  }

  protected resume(): void {
    const element = this.player()?.nativeElement;
    const resume = this.resumeAt;
    if (!element || !resume) return;
    this.resumeAt = null;
    // A version being made as it streams cannot seek yet: it starts there instead (t, in seconds).
    const seekable =
      element.seekable.length > 0 &&
      element.seekable.end(element.seekable.length - 1) >= resume.time;
    if (seekable) element.currentTime = resume.time;
    else if (resume.time > 1) {
      const url = new URL(element.src);
      url.searchParams.set('t', resume.time.toFixed(1));
      element.src = url.href;
    }
    if (resume.playing) void element.play();
  }

  protected seekTo(ms: number): void {
    const element = this.player()?.nativeElement;
    if (element) element.currentTime = ms / 1000;
  }

  protected artistsOf(song: Song): string {
    return song.artists
      .filter((a) => a.role === 'PRIMARY')
      .map((a) => a.name)
      .join(', ');
  }

  protected async search(): Promise<void> {
    if (!this.query.trim()) return;
    const result = await this.gql.query(AiTrackSearchQuery, { search: this.query.trim() });
    this.songs.set(result.tracks.items);
  }

  protected link(trackId: string | null): Promise<void> {
    return this.run(() => this.gql.mutate(LinkMusicVideoMutation, { id: this.videoId(), trackId }));
  }

  protected unlock(): Promise<void> {
    return this.run(() => this.gql.mutate(UnlockMusicVideoMutation, { id: this.videoId() }));
  }

  protected setLive(live: boolean): Promise<void> {
    return this.run(() => this.gql.mutate(SetMusicVideoLiveMutation, { id: this.videoId(), live }));
  }

  protected realign(): Promise<void> {
    return this.run(async () => {
      await this.gql.mutate(RealignMusicVideoMutation, { id: this.videoId() });
      toast.success(this.i18n.t('videos.realigning'));
    });
  }

  protected async remove(): Promise<void> {
    if (!confirm(this.i18n.t('videos.deleteConfirm'))) return;
    try {
      await this.gql.mutate(DeleteMusicVideoMutation, { id: this.videoId() });
      this.deleted.emit();
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    }
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    try {
      await action();
      this.songs.set([]);
      this.query = '';
      await this.load();
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    }
  }

  private async load(): Promise<void> {
    const before = this.video();
    const v = (await this.gql.query(VideoQuery, { id: this.videoId() })).musicVideo;
    this.video.set(v);
    // What the song's audio is mixed from: when it changes, the video is loaded again.
    const mix = `${v.song?.id}|${v.syncMethod}|${v.manualOffsetMs}`;
    if (!this.streams() || this.streams()!.mix !== mix)
      this.streams.set({ track: v.trackAudioUrl, video: v.videoAudioUrl, mix });
    if (before) this.changed.emit(v);
    const synced = !before || before.sync !== v.sync || before.syncMethod !== v.syncMethod;
    if (synced) {
      this.audio.set(v.sync === 'READY' ? v.audioMode : 'VIDEO');
      this.tellIfNotSynced(v);
    }
    if (synced || before.trackId !== v.trackId || before.manualOffsetMs !== v.manualOffsetMs)
      void this.loadLyrics();

    if (v.sync === 'PENDING') this.startPolling();
    else this.stopPolling();
  }

  private startPolling(): void {
    this.poll ??= setInterval(() => void this.load().catch(() => undefined), 4000);
  }

  private stopPolling(): void {
    if (this.poll) clearInterval(this.poll);
    this.poll = null;
  }
}
