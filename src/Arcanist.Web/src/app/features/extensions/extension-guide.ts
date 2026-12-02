import { Component, computed, inject, input, output, signal } from '@angular/core';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type { ExtensionFieldsFragment as Extension } from '../../graphql/generated/graphql';
import { Guided, GuidedStep } from '../../shared/guided';

/** The extensions that come with Arcanist, which the panel can explain in its own words. */
export const EXPLAINED = [
  'ai',
  'dlna',
  'mstream',
  'server-audio',
  'subsonic',
  'ultimate-cloud',
] as const;

/** Those with an assistant of their own to set them up once on: its page. */
export const SETUP_PAGES: Readonly<Record<string, string>> = {
  dlna: '/dlna',
  'server-audio': '/server-audio',
};

export function isExplained(extension: Extension): boolean {
  return extension.builtIn && (EXPLAINED as readonly string[]).includes(extension.id);
}

/** Before switching an extension on or off in the easy mode: what it is for, what it needs and what will change. */
@Component({
  selector: 'app-extension-guide',
  imports: [Guided, TranslatePipe],
  host: { class: 'block min-w-0' },
  template: `
    <app-guided
      [steps]="steps()"
      [step]="step()"
      [finishLabel]="finishLabel()"
      [summary]="summary()"
      (stepChange)="step.set($event)"
      (finished)="confirmed.emit()"
      (cancelled)="cancelled.emit()"
    >
      @if (step() === 'about') {
        <div class="grid gap-3 text-sm">
          @if (explained()) {
            <p>{{ 'easy.extension.about.' + extension().id + '.does' | t }}</p>
            <p class="text-muted-foreground">
              {{ 'easy.extension.about.' + extension().id + '.needs' | t }}
            </p>
          } @else {
            <p>{{ extension().description || ('easy.extension.noDescription' | t) }}</p>
          }
        </div>
      }
    </app-guided>
  `,
})
export class ExtensionGuide {
  readonly extension = input.required<Extension>();
  /** What the user asked for: to switch it on, or off. */
  readonly enabling = input.required<boolean>();
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  private readonly i18n = inject(I18n);

  protected readonly step = signal('about');
  protected readonly explained = computed(() => isExplained(this.extension()));

  protected readonly steps = computed<GuidedStep[]>(() => {
    this.i18n.language();
    const name = this.extension().name;
    // Switching off asks once; switching on says first what it is for.
    const ids = this.enabling() ? ['about', 'confirm'] : ['off'];
    return ids.map((id) => ({
      id,
      title: this.i18n.t(`easy.extension.steps.${id}.title`, { name }),
      help: this.i18n.t(`easy.extension.steps.${id}.help`),
    }));
  });

  protected readonly finishLabel = computed(() => {
    this.i18n.language();
    return this.i18n.t(this.enabling() ? 'easy.extension.turnOn' : 'easy.extension.turnOff');
  });

  protected readonly summary = computed(() => {
    this.i18n.language();
    const extension = this.extension();
    if (!this.enabling()) return [this.i18n.t('easy.extension.summary.off')];
    const lines = [this.i18n.t('easy.extension.summary.on', { name: extension.name })];
    // One that is installed only loads when the server starts.
    if (!extension.builtIn) lines.push(this.i18n.t('easy.extension.summary.restart'));
    if (SETUP_PAGES[extension.id]) lines.push(this.i18n.t('easy.extension.summary.setup'));
    return lines;
  });
}
