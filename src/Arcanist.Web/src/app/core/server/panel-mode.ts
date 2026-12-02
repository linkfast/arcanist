import { Injectable, computed, signal } from '@angular/core';
import type { PanelMode as PanelModeName } from '../../graphql/generated/graphql';

export type { PanelModeName };

/**
 * How much of itself the panel shows. In the easy mode, advanced pages and options stay hidden until the user asks to
 * see them, which lasts until a reload or signing out. It only changes what is shown: what each may do is the server's.
 */
@Injectable({ providedIn: 'root' })
export class Panel {
  readonly mode = signal<PanelModeName>('ADVANCED');
  readonly easy = computed(() => this.mode() === 'EASY');
  /** In the easy mode, advanced things are shown for now. */
  readonly revealed = signal(false);
  /** Whether advanced pages and options are hidden. */
  readonly simple = computed(() => this.easy() && !this.revealed());

  set(mode: PanelModeName): void {
    if (mode === this.mode()) return;
    this.mode.set(mode);
    this.revealed.set(false);
  }

  toggle(): void {
    this.revealed.update((shown) => !shown);
  }
}
