import { Component, OnInit, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideVolume2 } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ApiError } from '../../core/api/rest';
import { EnabledExtensions } from '../../core/extensions/enabled-extensions';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type { ServerAudioStatusFieldsFragment as Status } from '../../graphql/generated/graphql';
import {
  ServerAudioQuery,
  SetExtensionEnabledMutation,
  SetServerAudioSettingsMutation,
  TestServerAudioMutation,
} from '../../graphql/operations';
import { Choice, Choices } from '../../shared/choices';
import { Guided, GuidedStep } from '../../shared/guided';
import { HostHelp } from '../../shared/host-help';

type StepId = 'about' | 'device' | 'name' | 'summary';

/**
 * Server audio and Ultimate Wave, a question at a time: the speakers connected to the server, under what name they
 * appear, and how to reach them from the account's other devices.
 */
@Component({
  selector: 'app-wave-wizard',
  imports: [
    FormsModule,
    RouterLink,
    NgIcon,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    HlmSpinnerImports,
    TranslatePipe,
    Choices,
    Guided,
    HostHelp,
  ],
  providers: [provideIcons({ lucideVolume2 })],
  host: { class: 'block min-w-0' },
  template: `
    <app-guided
      [steps]="steps()"
      [step]="step()"
      [finishLabel]="'easy.wave.finish' | t"
      [canContinue]="canContinue()"
      [busy]="busy()"
      [error]="error()"
      [summary]="summary()"
      (stepChange)="go($event)"
      (finished)="finish()"
      (cancelled)="cancelled.emit()"
    >
      @switch (step()) {
        @case ('about') {
          <ul class="grid list-disc gap-2 pl-5 text-sm">
            <li>{{ 'easy.wave.about.speakers' | t }}</li>
            <li>{{ 'easy.wave.about.wave' | t }}</li>
            <li>{{ 'easy.wave.about.turnsOn' | t }}</li>
          </ul>
        }
        @case ('device') {
          @if (status(); as current) {
            @if (!current.available || current.devices.length === 0) {
              <p class="text-sm text-destructive">{{ 'easy.wave.noDevices' | t }}</p>
              @if (current.unavailableReason) {
                <code class="text-xs break-all">{{ current.unavailableReason }}</code>
              }
              <app-host-help topic="audio" />
            } @else {
              <app-choices
                class="max-h-72 overflow-y-auto"
                [options]="devices()"
                [value]="deviceId()"
                (chosen)="deviceId.set($event)"
              />
            }
          } @else {
            <div class="flex justify-center py-6"><hlm-spinner /></div>
          }
        }
        @case ('name') {
          <hlm-field>
            <label hlmFieldLabel for="wave-wizard-name">{{
              'serverAudio.settings.name' | t
            }}</label>
            <input
              hlmInput
              id="wave-wizard-name"
              maxlength="64"
              autocomplete="off"
              [placeholder]="status()?.name ?? ''"
              [ngModel]="name()"
              (ngModelChange)="name.set($event)"
            />
          </hlm-field>
          <button
            hlmBtn
            variant="outline"
            type="button"
            class="justify-self-start gap-2"
            [disabled]="busy() || testing()"
            (click)="test()"
          >
            <ng-icon name="lucideVolume2" />
            {{ 'serverAudio.settings.test' | t }}
          </button>
          <p class="text-xs text-muted-foreground">{{ 'easy.wave.testHelp' | t }}</p>
        }
        @case ('summary') {
          @if ((status()?.connectAccounts ?? 0) === 0) {
            <p class="text-sm">
              {{ 'easy.wave.noAccount' | t }}
              <a class="underline" routerLink="/account/cloud" (click)="finish()">{{
                'easy.wave.linkAccount' | t
              }}</a>
            </p>
          }
        }
      }
    </app-guided>
  `,
})
export class WaveWizard implements OnInit {
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  private readonly gql = inject(Gql);
  private readonly extensions = inject(EnabledExtensions);
  private readonly i18n = inject(I18n);

  protected readonly step = signal<StepId>('about');
  protected readonly status = signal<Status | null>(null);
  /** The chosen device: empty for the system's default. */
  protected readonly deviceId = signal('');
  protected readonly name = signal('');
  protected readonly busy = signal(false);
  protected readonly testing = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly steps = computed<GuidedStep[]>(() => {
    this.i18n.language();
    return (['about', 'device', 'name', 'summary'] as StepId[]).map((id) => ({
      id,
      title: this.i18n.t(`easy.wave.steps.${id}.title`),
      help: this.i18n.t(`easy.wave.steps.${id}.help`),
    }));
  });

  protected readonly devices = computed<Choice[]>(() => {
    this.i18n.language();
    return [
      {
        value: '',
        title: this.i18n.t('serverAudio.settings.systemDefault'),
        help: this.i18n.t('easy.wave.defaultHelp'),
      },
      ...(this.status()?.devices ?? []).map((device) => ({
        value: device.id,
        title: device.name,
        help: this.i18n.t('easy.wave.deviceHelp', { channels: device.channels ?? 2 }),
      })),
    ];
  });

  protected readonly canContinue = computed(() => {
    if (this.step() === 'about') return true;
    const status = this.status();
    return !!status && status.available && status.devices.length > 0;
  });

  protected readonly summary = computed(() => {
    this.i18n.language();
    const status = this.status();
    const device =
      status?.devices.find((d) => d.id === this.deviceId())?.name ??
      this.i18n.t('serverAudio.settings.systemDefault');
    const lines = [
      this.i18n.t('easy.wave.summary.device', { device }),
      this.i18n.t('easy.wave.summary.name', { name: this.name().trim() || status?.name || '' }),
    ];
    if ((status?.connectAccounts ?? 0) > 0)
      lines.push(this.i18n.t('serverAudio.output.connect', { count: status!.connectAccounts }));
    return lines;
  });

  async ngOnInit(): Promise<void> {
    await this.run(async () => {
      const status = await this.load();
      this.deviceId.set(status.deviceId ?? '');
      this.name.set(status.customName ?? '');
    });
  }

  protected async go(step: string): Promise<void> {
    this.error.set(null);
    // Its devices and its name are the extension's: it is turned on to go on.
    if (this.step() === 'about' && step !== 'about' && !this.status()?.enabled) {
      const on = await this.run(async () => {
        await this.gql.mutate(SetExtensionEnabledMutation, { id: 'server-audio', enabled: true });
        await this.extensions.refresh();
        await this.load();
      });
      if (!on) return;
    }
    this.step.set(step as StepId);
  }

  protected async test(): Promise<void> {
    this.testing.set(true);
    await this.run(async () => {
      await this.apply();
      await this.gql.mutate(TestServerAudioMutation);
    });
    this.testing.set(false);
  }

  protected async finish(): Promise<void> {
    if (await this.run(() => this.apply())) {
      toast.success(this.i18n.t('serverAudio.saved'));
      this.saved.emit();
    }
  }

  private async load(): Promise<Status> {
    const status = (await this.gql.query(ServerAudioQuery)).serverAudio;
    this.status.set(status);
    return status;
  }

  private async apply(): Promise<void> {
    const result = await this.gql.mutate(SetServerAudioSettingsMutation, {
      input: { deviceId: this.deviceId() || null, name: this.name().trim() || null },
    });
    this.status.set(result.setServerAudioSettings);
  }

  private async run(action: () => Promise<unknown>): Promise<boolean> {
    this.busy.set(true);
    this.error.set(null);
    try {
      await action();
      return true;
    } catch (error) {
      const apiError = ApiError.from(error);
      this.error.set(this.i18n.error(Object.values(apiError.fields)[0]?.[0] ?? apiError.code));
      return false;
    } finally {
      this.busy.set(false);
    }
  }
}
