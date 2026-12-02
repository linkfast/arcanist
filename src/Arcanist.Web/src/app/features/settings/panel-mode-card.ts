import { Component, computed, inject, signal } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ApiError } from '../../core/api/rest';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { Panel, PanelModeName } from '../../core/server/panel-mode';
import { SetPanelModeMutation } from '../../graphql/operations';
import { Choice, Choices } from '../../shared/choices';

/** How much of itself the panel shows, for everyone who uses it. */
@Component({
  selector: 'app-panel-mode-card',
  imports: [HlmCardImports, TranslatePipe, Choices],
  template: `
    <section hlmCard data-tour="settings-panel-mode">
      <div hlmCardHeader>
        <h2 hlmCardTitle>{{ 'easy.panel.title' | t }}</h2>
        <p hlmCardDescription>{{ 'easy.panel.description' | t }}</p>
      </div>
      <div hlmCardContent>
        <app-choices
          [label]="'easy.panel.title' | t"
          [options]="modes()"
          [value]="panel.mode()"
          [disabled]="busy()"
          (chosen)="change($any($event))"
        />
      </div>
    </section>
  `,
})
export class PanelModeCard {
  private readonly gql = inject(Gql);
  private readonly i18n = inject(I18n);
  protected readonly panel = inject(Panel);
  protected readonly busy = signal(false);

  protected readonly modes = computed<Choice[]>(() => {
    this.i18n.language();
    return ['EASY', 'ADVANCED'].map((value) => ({
      value,
      title: this.i18n.t(`easy.panel.${value}.title`),
      help: this.i18n.t(`easy.panel.${value}.help`),
    }));
  });

  protected async change(mode: PanelModeName): Promise<void> {
    if (mode === this.panel.mode()) return;
    this.busy.set(true);
    try {
      await this.gql.mutate(SetPanelModeMutation, { mode });
      this.panel.set(mode);
      toast.success(this.i18n.t('common.saved'));
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    } finally {
      this.busy.set(false);
    }
  }
}
