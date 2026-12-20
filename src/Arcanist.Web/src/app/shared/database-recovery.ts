import { Component, OnInit, inject, signal } from '@angular/core';
import { BrnAlertDialogContent } from '@spartan-ng/brain/alert-dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ApiError } from '../core/api/rest';
import { Gql } from '../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../core/i18n/i18n';
import type {
  CheckDatabaseMutation as CheckResult,
  DatabaseRecoveryFieldsFragment as Recovery,
} from '../graphql/generated/graphql';
import {
  CheckDatabaseMutation,
  DatabaseRecoveryQuery,
  RequestDatabaseRepairMutation,
} from '../graphql/operations';
import { DateTimePipe } from './format';

type Check = CheckResult['checkDatabase'];

/**
 * Looking at the SQLite database for damage (a power cut, a failing disk) and repairing it. The check only reads; the
 * repair restarts the server, whose next start copies the damaged file aside and repairs it before opening it. It also
 * says what the start found: a stop that was not clean, or a repair it made.
 */
@Component({
  selector: 'app-database-recovery',
  imports: [
    BrnAlertDialogContent,
    HlmAlertImports,
    HlmAlertDialogImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    TranslatePipe,
    DateTimePipe,
  ],
  template: `
    @if (recovery(); as current) {
      @if (current.supported) {
        <section hlmCard data-tour="database-recovery">
          <div hlmCardHeader>
            <h2 hlmCardTitle>{{ 'database.recovery.title' | t }}</h2>
            <p hlmCardDescription>{{ 'database.recovery.description' | t }}</p>
          </div>
          <div hlmCardContent class="grid gap-3 text-sm">
            @if (current.uncleanShutdown) {
              <div hlmAlert>
                <p hlmAlertDescription>{{ 'database.recovery.unclean' | t }}</p>
              </div>
            }
            @if (current.lastRepair; as repair) {
              <div hlmAlert [variant]="repair.succeeded ? 'default' : 'destructive'">
                <p hlmAlertDescription class="grid gap-1">
                  <span>
                    {{
                      (repair.succeeded
                        ? 'database.recovery.repaired.' + repair.method
                        : 'database.recovery.failed'
                      ) | t
                    }}
                    <span class="text-muted-foreground">({{ repair.at | dateTime }})</span>
                  </span>
                  @if (repair.succeeded && (repair.lostRows > 0 || repair.removedOrphans > 0)) {
                    <span>
                      {{
                        'database.recovery.lost'
                          | t: { rows: repair.lostRows, orphans: repair.removedOrphans }
                      }}
                    </span>
                  }
                  @if (repair.error) {
                    <span class="font-mono text-xs break-all">{{ repair.error }}</span>
                  }
                  @if (repair.backupDirectory) {
                    <span class="text-muted-foreground">
                      {{ 'database.recovery.backup' | t }}
                      <span class="font-mono text-xs break-all">{{ repair.backupDirectory }}</span>
                    </span>
                  }
                </p>
              </div>
            }

            @if (checked(); as result) {
              @if (result.ok) {
                <div hlmAlert>
                  <p hlmAlertDescription>{{ 'database.recovery.fine' | t }}</p>
                </div>
              } @else {
                <div hlmAlert variant="destructive">
                  <p hlmAlertDescription class="grid gap-1">
                    <span class="font-medium">{{ 'database.recovery.problems' | t }}</span>
                    @for (error of result.integrityErrors.slice(0, 5); track $index) {
                      <span class="font-mono text-xs break-all whitespace-pre-line">{{
                        error
                      }}</span>
                    }
                    @for (value of result.invalidValues; track value.table + value.column) {
                      <span class="text-xs">
                        {{
                          'database.recovery.invalid'
                            | t: { rows: value.rows, where: value.table + '.' + value.column }
                        }}
                      </span>
                    }
                  </p>
                </div>
              }
            }

            @if (waiting()) {
              <div class="flex items-center gap-2">
                <hlm-spinner class="size-4" />
                {{ 'database.recovery.waiting' | t }}
              </div>
            }

            <p class="text-xs text-muted-foreground">{{ 'database.recovery.safe' | t }}</p>
            <div class="flex flex-wrap gap-2">
              <button hlmBtn variant="outline" type="button" [disabled]="busy()" (click)="check()">
                @if (checking()) {
                  <hlm-spinner class="size-4" />
                }
                {{ 'database.recovery.check' | t }}
              </button>
              <button
                hlmBtn
                [variant]="checked() && !checked()?.ok ? 'default' : 'outline'"
                type="button"
                [disabled]="busy()"
                (click)="confirming.set(true)"
              >
                {{ 'database.recovery.repair' | t }}
              </button>
            </div>
          </div>
        </section>
      }
    }

    <hlm-alert-dialog [state]="confirming() ? 'open' : 'closed'" (closed)="confirming.set(false)">
      <hlm-alert-dialog-content *brnAlertDialogContent="let ctx">
        <hlm-alert-dialog-header>
          <h3 hlmAlertDialogTitle>{{ 'database.recovery.confirmTitle' | t }}</h3>
          <p hlmAlertDialogDescription>{{ 'database.recovery.confirmHelp' | t }}</p>
        </hlm-alert-dialog-header>
        <hlm-alert-dialog-footer>
          <button hlmAlertDialogCancel type="button" (click)="confirming.set(false)">
            {{ 'common.cancel' | t }}
          </button>
          <button hlmAlertDialogAction type="button" (click)="repair()">
            {{ 'database.recovery.repair' | t }}
          </button>
        </hlm-alert-dialog-footer>
      </hlm-alert-dialog-content>
    </hlm-alert-dialog>
  `,
})
export class DatabaseRecoveryCard implements OnInit {
  private readonly gql = inject(Gql);
  private readonly i18n = inject(I18n);

  protected readonly recovery = signal<Recovery | null>(null);
  protected readonly checked = signal<Check | null>(null);
  protected readonly checking = signal(false);
  protected readonly waiting = signal(false);
  protected readonly confirming = signal(false);

  protected busy(): boolean {
    return this.checking() || this.waiting();
  }

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<void> {
    try {
      this.recovery.set((await this.gql.query(DatabaseRecoveryQuery)).databaseRecovery);
    } catch {
      // Without the status the card is simply not shown.
    }
  }

  protected async check(): Promise<void> {
    this.checking.set(true);
    try {
      this.checked.set((await this.gql.mutate(CheckDatabaseMutation)).checkDatabase);
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    } finally {
      this.checking.set(false);
    }
  }

  /** Restarts the server (it repairs the database when it starts) and waits until it answers again. */
  protected async repair(): Promise<void> {
    this.confirming.set(false);
    try {
      await this.gql.mutate(RequestDatabaseRepairMutation);
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
      return;
    }

    this.waiting.set(true);
    this.checked.set(null);
    const started = Date.now();
    let wentDown = false;
    // Down first (up to 15 s), then up again: a big database takes minutes to repair.
    while (Date.now() - started < 30 * 60_000) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const up = await fetch('/health', { cache: 'no-store' })
        .then((r) => r.ok)
        .catch(() => false);
      if (!up) wentDown = true;
      else if (wentDown || Date.now() - started > 15_000) break;
    }

    this.waiting.set(false);
    try {
      await this.load();
      toast.success(this.i18n.t('database.recovery.done'));
    } catch {
      toast.error(this.i18n.t('extensions.list.restartUnreachable'));
    }
  }
}
