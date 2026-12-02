import { Component, computed, inject, input, signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { Panel } from '../../core/server/panel-mode';
import { AdvancedToggle } from '../../shared/advanced-toggle';
import { PanelModeCard } from './panel-mode-card';
import { TranslatePipe } from '../../core/i18n/i18n';
import { SectionLayout, activeSection, settingsSections } from '../../shared/section-layout';
import { HostCard } from './host-card';
import { LyricsTimingCard } from './lyrics-timing-card';
import { MaintenanceCard } from './maintenance-card';
import { OnlineServicesCard } from './online-services-card';
import { OpenSourceCard } from './open-source-card';
import { PrivacyCard } from './privacy-card';
import { RatingModeCard } from './rating-mode-card';
import { SecondFactorCard } from './second-factor-card';
import { SharingCard } from './sharing-card';
import { UpdatesCard } from './updates-card';

/** Server-wide settings, one section at a time: the side menu lists them (conversion has its own page). */
@Component({
  selector: 'app-settings-page',
  imports: [
    SectionLayout,
    LyricsTimingCard,
    PrivacyCard,
    OpenSourceCard,
    MaintenanceCard,
    OnlineServicesCard,
    RatingModeCard,
    SecondFactorCard,
    SharingCard,
    UpdatesCard,
    HostCard,
    PanelModeCard,
    AdvancedToggle,
    TranslatePipe,
  ],
  template: `
    <app-section-layout heading="settings.title" [section]="active()">
      @switch (active()?.id) {
        @case ('general') {
          <app-panel-mode-card />
          <app-rating-mode-card />
          @if (auth.isAdmin() && !panel.simple()) {
            <app-lyrics-timing-card />
          }
        }
        @case ('privacy') {
          <app-privacy-card (changed)="privacyVersion.update((v) => v + 1)" />
          @if (!panel.simple()) {
            @for (version of [privacyVersion()]; track version) {
              <app-online-services-card />
            }
          }
        }
        @case ('security') {
          @if (panel.easy()) {
            <p class="rounded-lg border bg-muted/40 p-3 text-sm">
              {{ 'easy.settings.secondFactor' | t }}
            </p>
          }
          <app-second-factor-card />
        }
        @case ('sharing') {
          <app-sharing-card />
        }
        @case ('server') {
          <app-updates-card />
          @if (!panel.simple()) {
            <app-host-card />
            <app-open-source-card />
          }
        }
        @case ('maintenance') {
          <app-maintenance-card />
        }
      }
      <app-advanced-toggle />
    </app-section-layout>
  `,
})
export class SettingsPage {
  protected readonly auth = inject(AuthService);
  protected readonly panel = inject(Panel);

  /** From the URL (`/settings/<section>`). */
  readonly section = input<string>();

  protected readonly active = computed(() =>
    activeSection(settingsSections(this.auth.isAdmin()), this.section()),
  );

  /** Remakes the online services card when the privacy choices change what it may turn on. */
  protected readonly privacyVersion = signal(0);
}
