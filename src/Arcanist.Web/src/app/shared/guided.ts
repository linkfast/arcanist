import { Component, computed, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { TranslatePipe } from '../core/i18n/i18n';

/** A step of a guided task: its question and, in plain words, what it is about. Already translated. */
export interface GuidedStep {
  id: string;
  title: string;
  help: string;
}

/**
 * The frame of a guided task, inside a dialog: one question at a time, what it is for, and at the end what is going to
 * happen. Whoever uses it draws the content of the current step. Changing something (`jumpable`), any step can be opened
 * and saved from there.
 *
 * Not a form, so that a step may hold one of its own (the folder picker): Enter in a field goes on.
 */
@Component({
  selector: 'app-guided',
  imports: [HlmButtonImports, HlmDialogImports, HlmSpinnerImports, TranslatePipe],
  host: { class: 'block min-w-0' },
  template: `
    <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4" (keydown.enter)="onEnter($event)">
      <hlm-dialog-header>
        <p class="text-xs text-muted-foreground">
          {{ 'setup.stepOf' | t: { current: index() + 1, total: steps().length } }}
        </p>
        <h3 hlmDialogTitle>{{ current().title }}</h3>
        <p hlmDialogDescription>{{ current().help }}</p>
      </hlm-dialog-header>

      <div class="flex gap-1">
        @for (item of steps(); track item.id; let i = $index) {
          <button
            type="button"
            class="h-1.5 flex-1 rounded-full transition-colors disabled:cursor-default"
            [class.bg-primary]="i <= index()"
            [class.bg-muted]="i > index()"
            [disabled]="!jumpable() && i >= index()"
            [title]="item.title"
            [attr.aria-label]="item.title"
            [attr.aria-current]="i === index() ? 'step' : null"
            (click)="stepChange.emit(item.id)"
          ></button>
        }
      </div>

      <ng-content />

      @if (last() && summary().length > 0) {
        <div class="grid gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
          <p class="font-medium">{{ 'easy.guided.willHappen' | t }}</p>
          <ul class="grid list-disc gap-1 pl-5">
            @for (line of summary(); track $index) {
              <li class="break-words">{{ line }}</li>
            }
          </ul>
        </div>
      }

      @if (error()) {
        <p class="text-sm text-destructive" role="alert">{{ error() }}</p>
      }

      <hlm-dialog-footer class="flex-wrap">
        <button hlmBtn variant="ghost" type="button" class="sm:mr-auto" (click)="cancelled.emit()">
          {{ 'common.cancel' | t }}
        </button>
        @if (index() > 0) {
          <button hlmBtn variant="outline" type="button" [disabled]="busy()" (click)="back()">
            {{ 'easy.guided.back' | t }}
          </button>
        }
        @if (jumpable() && !last()) {
          <button
            hlmBtn
            variant="outline"
            type="button"
            [disabled]="busy() || !canContinue()"
            (click)="finished.emit()"
          >
            {{ 'common.save' | t }}
          </button>
        }
        <button hlmBtn type="button" [disabled]="busy() || !canContinue()" (click)="advance()">
          @if (busy()) {
            <hlm-spinner class="size-4" />
          }
          {{ last() ? finishLabel() : ('easy.guided.next' | t) }}
        </button>
      </hlm-dialog-footer>
    </div>
  `,
})
export class Guided {
  readonly steps = input.required<GuidedStep[]>();
  readonly step = input.required<string>();
  readonly finishLabel = input.required<string>();
  readonly canContinue = input(true);
  readonly busy = input(false);
  readonly error = input<string | null>(null);
  /** What finishing will do, shown on the last step. */
  readonly summary = input<string[]>([]);
  readonly jumpable = input(false);
  readonly stepChange = output<string>();
  readonly finished = output<void>();
  readonly cancelled = output<void>();

  protected readonly index = computed(() =>
    Math.max(
      0,
      this.steps().findIndex((s) => s.id === this.step()),
    ),
  );
  protected readonly current = computed(() => this.steps()[this.index()]);
  protected readonly last = computed(() => this.index() === this.steps().length - 1);

  protected back(): void {
    this.stepChange.emit(this.steps()[this.index() - 1].id);
  }

  protected advance(): void {
    if (this.busy() || !this.canContinue()) return;
    if (this.last()) this.finished.emit();
    else this.stepChange.emit(this.steps()[this.index() + 1].id);
  }

  protected onEnter(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.closest('form')) return;
    event.preventDefault();
    this.advance();
  }
}
