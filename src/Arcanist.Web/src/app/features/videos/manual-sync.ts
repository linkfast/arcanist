import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { ApiError } from '../../core/api/rest';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { SetMusicVideoSyncOffsetMutation, VideoSongStreamQuery } from '../../graphql/operations';

/** How far the preview's song may drift from the picture before it is put back. */
const DRIFT_SECONDS = 0.15;

/**
 * Syncs a music video with its song by hand: where the song starts in the video. The preview plays the video's
 * picture with the song placed there (and the video's own audio around it), as the server will mix it.
 */
@Component({
  selector: 'app-manual-sync',
  imports: [HlmButtonImports, HlmInputImports, TranslatePipe],
  template: `
    <div class="grid gap-3">
      <p class="text-xs text-muted-foreground">{{ 'videos.manual.help' | t }}</p>

      <video
        #video
        class="aspect-video w-full rounded-lg bg-black"
        controls
        preload="metadata"
        [src]="videoUrl()"
        (play)="started.emit()"
      ></video>
      @if (songUrl(); as url) {
        <audio #audio preload="auto" [src]="url"></audio>
      }

      <div class="flex flex-wrap items-center gap-2 text-sm">
        <label class="flex items-center gap-2">
          {{ 'videos.manual.offset' | t }}
          <input
            hlmInput
            type="number"
            step="0.01"
            class="w-28"
            [value]="seconds()"
            (change)="type($event)"
          />
        </label>
        @for (step of steps; track step) {
          <button hlmBtn size="sm" variant="outline" type="button" (click)="nudge(step)">
            {{ step > 0 ? '+' + step : step }} s
          </button>
        }
      </div>
      <div class="flex flex-wrap gap-2">
        <button hlmBtn size="sm" variant="outline" type="button" (click)="markHere()">
          {{ 'videos.manual.here' | t }}
        </button>
        <button hlmBtn size="sm" type="button" [disabled]="busy()" (click)="save(offsetMs())">
          {{ 'videos.manual.save' | t }}
        </button>
        @if (current() !== null) {
          <button hlmBtn size="sm" variant="outline" type="button" (click)="save(null)">
            {{ 'videos.manual.remove' | t }}
          </button>
        }
      </div>
    </div>
  `,
})
export class ManualSync implements OnInit, OnDestroy {
  private readonly gql = inject(Gql);
  private readonly i18n = inject(I18n);

  readonly videoId = input.required<string>();
  /** The video with its own audio. */
  readonly videoUrl = input.required<string>();
  readonly songId = input.required<string>();
  readonly songDurationMs = input.required<number>();
  /** The manual offset saved, if any. */
  readonly current = input.required<number | null>();
  readonly saved = output<void>();
  /** The preview started playing. */
  readonly started = output<void>();

  protected readonly steps = [-1, -0.1, 0.1, 1];
  protected readonly songUrl = signal<string | null>(null);
  protected readonly offsetMs = signal(0);
  protected readonly busy = signal(false);

  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');
  private readonly audio = viewChild<ElementRef<HTMLAudioElement>>('audio');
  private follow: ReturnType<typeof setInterval> | null = null;

  protected seconds(): string {
    return (this.offsetMs() / 1000).toFixed(2);
  }

  async ngOnInit(): Promise<void> {
    this.offsetMs.set(this.current() ?? 0);
    this.follow = setInterval(() => this.align(), 100);
    try {
      const track = (await this.gql.query(VideoSongStreamQuery, { id: this.songId() })).track;
      this.songUrl.set(track.streamUrl);
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    }
  }

  ngOnDestroy(): void {
    if (this.follow) clearInterval(this.follow);
    this.audio()?.nativeElement.pause();
  }

  protected type(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(value)) this.offsetMs.set(Math.round(value * 1000));
  }

  protected nudge(seconds: number): void {
    this.offsetMs.update((ms) => ms + Math.round(seconds * 1000));
  }

  protected markHere(): void {
    const element = this.video()?.nativeElement;
    if (element) this.offsetMs.set(Math.round(element.currentTime * 1000));
  }

  protected async save(offsetMs: number | null): Promise<void> {
    this.busy.set(true);
    try {
      await this.gql.mutate(SetMusicVideoSyncOffsetMutation, { id: this.videoId(), offsetMs });
      if (offsetMs === null) this.offsetMs.set(0);
      toast.success(this.i18n.t(offsetMs === null ? 'videos.manual.removed' : 'common.saved'));
      this.saved.emit();
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    } finally {
      this.busy.set(false);
    }
  }

  /** Keeps the song where the offset says: it sounds inside its stretch, the video's own audio outside. */
  private align(): void {
    const video = this.video()?.nativeElement;
    const audio = this.audio()?.nativeElement;
    if (!video || !audio) return;
    const at = video.currentTime - this.offsetMs() / 1000;
    const inside = at >= 0 && at < this.songDurationMs() / 1000;
    video.muted = inside;
    if (!inside || video.paused || video.seeking) {
      audio.pause();
      return;
    }
    audio.volume = video.volume;
    audio.playbackRate = video.playbackRate;
    if (Math.abs(audio.currentTime - at) > DRIFT_SECONDS) audio.currentTime = at;
    if (audio.paused) void audio.play().catch(() => undefined);
  }
}
