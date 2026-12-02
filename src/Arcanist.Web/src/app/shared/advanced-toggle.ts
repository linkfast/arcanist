import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { TranslatePipe } from '../core/i18n/i18n';
import { Panel } from '../core/server/panel-mode';

/** In the easy mode, shows the advanced pages and options for a while, or hides them again. */
@Component({
  selector: 'app-advanced-toggle',
  imports: [NgIcon, HlmButtonImports, TranslatePipe],
  providers: [provideIcons({ lucideEye, lucideEyeOff })],
  host: { class: 'block' },
  template: `
    @if (panel.easy()) {
      <button
        hlmBtn
        variant="ghost"
        size="sm"
        type="button"
        class="gap-2 text-muted-foreground"
        data-tour="advanced-toggle"
        [attr.aria-pressed]="panel.revealed()"
        [title]="'easy.advanced.help' | t"
        (click)="panel.toggle()"
      >
        <ng-icon [name]="panel.revealed() ? 'lucideEyeOff' : 'lucideEye'" />
        {{ (panel.revealed() ? 'easy.advanced.hide' : 'easy.advanced.show') | t }}
      </button>
    }
  `,
})
export class AdvancedToggle {
  protected readonly panel = inject(Panel);
}
