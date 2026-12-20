import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDatabaseBackup } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { AuthService } from '../core/auth/auth.service';
import { Gql } from '../core/graphql/gql.service';
import { TranslatePipe } from '../core/i18n/i18n';
import type { DatabaseRecoveryFieldsFragment as Recovery } from '../graphql/generated/graphql';
import { AcknowledgeDatabaseRecoveryMutation, DatabaseRecoveryQuery } from '../graphql/operations';
import { DateTimePipe } from '../shared/format';
import { TourService } from '../core/tour/tour.service';

/**
 * Tells administrators that, after a stop that was not clean, the server repaired its database (or could not): what
 * it did, what was lost and where the damaged original is. It stays until someone says they saw it, and waits for a
 * tour to end.
 */
@Component({
  selector: 'app-recovery-notice',
  imports: [
    BrnDialogContent,
    HlmDialogImports,
    HlmButtonImports,
    NgIcon,
    RouterLink,
    TranslatePipe,
    DateTimePipe,
  ],
  providers: [provideIcons({ lucideDatabaseBackup })],
  template: `
    <hlm-dialog [state]="visible() ? 'open' : 'closed'" (closed)="dismiss()">
      <hlm-dialog-content class="sm:max-w-lg" *brnDialogContent="let ctx">
        @if (repair(); as r) {
          <hlm-dialog-header>
            <h3 hlmDialogTitle class="flex items-center gap-2">
              <ng-icon
                name="lucideDatabaseBackup"
                class="shrink-0"
                [class]="r.succeeded ? 'text-primary' : 'text-destructive'"
              />
              {{ (r.succeeded ? 'recovery.notice.title' : 'recovery.notice.failedTitle') | t }}
            </h3>
            <p hlmDialogDescription>
              {{
                (r.succeeded
                  ? 'recovery.notice.' + (r.trigger === 'unclean_shutdown' ? 'unclean' : 'other')
                  : 'recovery.notice.failed'
                ) | t
              }}
              ({{ r.at | dateTime }})
            </p>
          </hlm-dialog-header>
          <div class="grid gap-2 text-sm">
            @if (r.succeeded) {
              <p>{{ 'database.recovery.repaired.' + r.method | t }}</p>
              @if (r.lostRows > 0 || r.removedOrphans > 0) {
                <p class="rounded-md border border-amber-500/40 bg-amber-500/10 p-3">
                  {{
                    'database.recovery.lost' | t: { rows: r.lostRows, orphans: r.removedOrphans }
                  }}
                </p>
              }
            } @else if (r.error) {
              <p class="font-mono text-xs break-all">{{ r.error }}</p>
            }
            @if (r.backupDirectory) {
              <p class="text-muted-foreground">
                {{ 'database.recovery.backup' | t }}
                <span class="font-mono text-xs break-all">{{ r.backupDirectory }}</span>
              </p>
            }
          </div>
          <hlm-dialog-footer>
            <a hlmBtn variant="outline" routerLink="/database" (click)="dismiss()">
              {{ 'recovery.notice.details' | t }}
            </a>
            <button hlmBtn type="button" (click)="acknowledge()">
              {{ 'recovery.notice.ok' | t }}
            </button>
          </hlm-dialog-footer>
        }
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class RecoveryNotice implements OnInit {
  private readonly gql = inject(Gql);
  private readonly auth = inject(AuthService);
  private readonly tour = inject(TourService);

  protected readonly status = signal<Recovery | null>(null);
  protected readonly closed = signal(false);
  protected readonly repair = computed(() => this.status()?.lastRepair ?? null);
  protected readonly visible = computed(
    () => !!this.repair() && !this.closed() && !this.tour.active(),
  );

  async ngOnInit(): Promise<void> {
    if (!this.auth.isAdmin()) return;
    try {
      const status = (await this.gql.query(DatabaseRecoveryQuery)).databaseRecovery;
      if (status.lastRepair && !status.lastRepairAcknowledged) this.status.set(status);
    } catch {
      // A notice is not worth an error.
    }
  }

  /** Closing it hides it until the panel opens again; «Got it» is what stops it for good. */
  protected dismiss(): void {
    this.closed.set(true);
  }

  protected async acknowledge(): Promise<void> {
    this.closed.set(true);
    try {
      await this.gql.mutate(AcknowledgeDatabaseRecoveryMutation);
    } catch {
      // It asks again next time: nothing is lost.
    }
  }
}
