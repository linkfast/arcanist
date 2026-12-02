import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { ApiError } from '../../core/api/rest';
import { EnabledExtensions } from '../../core/extensions/enabled-extensions';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type {
  DlnaSection,
  DlnaStatusFieldsFragment as Status,
} from '../../graphql/generated/graphql';
import { SetDlnaSettingsMutation, SetExtensionEnabledMutation } from '../../graphql/operations';
import { Guided, GuidedStep } from '../../shared/guided';

type StepId = 'about' | 'libraries' | 'name' | 'summary';

/** The folders devices see when none were chosen yet. */
const SECTIONS: DlnaSection[] = [
  'ARTISTS',
  'ALBUMS',
  'GENRES',
  'FOLDERS',
  'PLAYLISTS',
  'RECENTLY_ADDED',
];

/** Showing music to TVs and speakers, a question at a time: which libraries and under what name. */
@Component({
  selector: 'app-dlna-wizard',
  imports: [
    FormsModule,
    HlmCheckboxImports,
    HlmFieldImports,
    HlmInputImports,
    TranslatePipe,
    Guided,
  ],
  host: { class: 'block min-w-0' },
  template: `
    <app-guided
      [steps]="steps()"
      [step]="step()"
      [finishLabel]="'easy.dlna.finish' | t"
      [canContinue]="step() === 'about' || chosen().length > 0"
      [busy]="busy()"
      [error]="error()"
      [summary]="summary()"
      (stepChange)="go($event)"
      (finished)="save()"
      (cancelled)="cancelled.emit()"
    >
      @switch (step()) {
        @case ('about') {
          <ul class="grid list-disc gap-2 pl-5 text-sm">
            <li>{{ 'easy.dlna.about.devices' | t }}</li>
            <li>{{ 'easy.dlna.about.home' | t }}</li>
            <li class="text-amber-700 dark:text-amber-400">
              {{ 'easy.dlna.about.noPassword' | t }}
            </li>
          </ul>
        }
        @case ('libraries') {
          <div class="grid gap-2">
            @for (library of libraries(); track library.id) {
              <label class="flex items-center gap-2 rounded-lg border p-3 text-sm">
                <hlm-checkbox
                  [checked]="chosen().includes(library.id)"
                  (checkedChange)="toggle(library.id, $event)"
                />
                {{ library.name }}
              </label>
            } @empty {
              <p class="text-sm text-muted-foreground">{{ 'dlna.libraries.none' | t }}</p>
            }
          </div>
        }
        @case ('name') {
          <hlm-field>
            <label hlmFieldLabel for="dlna-wizard-name">{{ 'dlna.server.name' | t }}</label>
            <input
              hlmInput
              id="dlna-wizard-name"
              maxlength="64"
              autocomplete="off"
              [placeholder]="status().name"
              [ngModel]="name()"
              (ngModelChange)="name.set($event)"
            />
          </hlm-field>
        }
      }
    </app-guided>
  `,
})
export class DlnaWizard implements OnInit {
  readonly status = input.required<Status>();
  readonly libraries = input.required<{ id: string; name: string }[]>();
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  private readonly gql = inject(Gql);
  private readonly extensions = inject(EnabledExtensions);
  private readonly i18n = inject(I18n);

  protected readonly step = signal<StepId>('about');
  protected readonly chosen = signal<string[]>([]);
  protected readonly name = signal('');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly steps = computed<GuidedStep[]>(() => {
    this.i18n.language();
    return (['about', 'libraries', 'name', 'summary'] as StepId[]).map((id) => ({
      id,
      title: this.i18n.t(`easy.dlna.steps.${id}.title`),
      help: this.i18n.t(`easy.dlna.steps.${id}.help`),
    }));
  });

  protected readonly summary = computed(() => {
    this.i18n.language();
    const names = this.libraries()
      .filter((l) => this.chosen().includes(l.id))
      .map((l) => l.name);
    return [
      this.i18n.t('easy.dlna.summary.name', {
        name: this.name().trim() || this.status().name,
      }),
      this.i18n.t('easy.dlna.summary.libraries', { names: names.join(', ') }),
      this.i18n.t('easy.dlna.summary.open'),
    ];
  });

  ngOnInit(): void {
    const status = this.status();
    this.name.set(status.friendlyName ?? '');
    this.chosen.set(status.libraryIds.filter((id) => this.libraries().some((l) => l.id === id)));
  }

  protected go(step: string): void {
    this.error.set(null);
    this.step.set(step as StepId);
  }

  protected toggle(id: string, on: boolean): void {
    this.chosen.update((ids) => (on ? [...ids, id] : ids.filter((i) => i !== id)));
  }

  protected async save(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      const status = this.status();
      // What is published first: turning it on never shows what was not chosen.
      await this.gql.mutate(SetDlnaSettingsMutation, {
        input: {
          friendlyName: this.name().trim() || null,
          libraryIds: this.chosen(),
          sections: status.sections.length > 0 ? status.sections : SECTIONS,
          ratingsUserId: status.ratingsUserId ?? null,
          starTracksUserIds: status.starTracksUserIds,
        },
      });
      if (!status.enabled) {
        await this.gql.mutate(SetExtensionEnabledMutation, { id: 'dlna', enabled: true });
        await this.extensions.refresh();
      }
      toast.success(this.i18n.t('dlna.saved'));
      this.saved.emit();
    } catch (error) {
      const apiError = ApiError.from(error);
      this.error.set(this.i18n.error(Object.values(apiError.fields)[0]?.[0] ?? apiError.code));
    } finally {
      this.busy.set(false);
    }
  }
}
