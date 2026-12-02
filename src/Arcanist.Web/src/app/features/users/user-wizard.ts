import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { ApiError, Permission } from '../../core/api/rest';
import { AuthService } from '../../core/auth/auth.service';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type { UserFieldsFragment as User } from '../../graphql/generated/graphql';
import {
  CreateUserMutation,
  SetUserLibrariesMutation,
  UpdateUserMutation,
} from '../../graphql/operations';
import { Choice, Choices } from '../../shared/choices';
import { Guided, GuidedStep } from '../../shared/guided';
import {
  PRESET_KINDS,
  UserKind,
  kindOf,
  permissionsOf,
  suggestPassword,
  suggestUserName,
} from '../../shared/user-kinds';
import { AccessLevels, AccessLibrary, grantsOf, levelsOf } from './library-access-editor';

type StepId = 'who' | 'kind' | 'libraries' | 'summary';

/** Every permission, in the order the choice by hand lists them. */
const PERMISSIONS: Permission[] = [
  'DOWNLOAD',
  'UPLOAD',
  'EDIT_METADATA',
  'DELETE_TRACKS',
  'SHARE_LINKS',
  'INVITE',
  'PLAY_ON_SERVER',
  'MANAGE_LIBRARIES',
  'RUN_SCANS',
  'MANAGE_USERS',
  'MANAGE_SETTINGS',
  'VIEW_ALL_STATS',
  'VIEW_ALL_WISHES',
];

/** Adding someone, or changing what they may do, a question at a time. */
@Component({
  selector: 'app-user-wizard',
  imports: [
    FormsModule,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmDialogImports,
    HlmFieldImports,
    HlmInputImports,
    TranslatePipe,
    Choices,
    Guided,
  ],
  host: { class: 'block min-w-0' },
  template: `
    @if (done()) {
      <div class="grid gap-4">
        <hlm-dialog-header>
          <h3 hlmDialogTitle>{{ 'easy.user.done.title' | t: { name: shownName() } }}</h3>
          <p hlmDialogDescription>{{ 'easy.user.done.help' | t }}</p>
        </hlm-dialog-header>
        <pre class="rounded-md bg-muted p-3 text-xs whitespace-pre-wrap break-all">{{
          instructions()
        }}</pre>
        @if (localAddress) {
          <p class="text-xs text-amber-700 dark:text-amber-400">
            {{ 'easy.user.done.localhost' | t }}
          </p>
        }
        <hlm-dialog-footer>
          <button hlmBtn variant="outline" type="button" (click)="copy()">
            {{ 'easy.user.done.copy' | t }}
          </button>
          <button hlmBtn type="button" (click)="saved.emit()">{{ 'common.done' | t }}</button>
        </hlm-dialog-footer>
      </div>
    } @else {
      <app-guided
        [steps]="steps()"
        [step]="step()"
        [finishLabel]="(user() ? 'common.save' : 'easy.user.finishCreate') | t"
        [canContinue]="canContinue()"
        [busy]="busy()"
        [error]="error()"
        [summary]="summary()"
        [jumpable]="user() !== null"
        (stepChange)="go($event)"
        (finished)="save()"
        (cancelled)="cancelled.emit()"
      >
        @switch (step()) {
          @case ('who') {
            <hlm-field>
              <label hlmFieldLabel for="wizard-person">{{ 'easy.user.name' | t }}</label>
              <input
                hlmInput
                id="wizard-person"
                autocomplete="off"
                [ngModel]="displayName()"
                (ngModelChange)="setDisplayName($event)"
              />
            </hlm-field>
            @if (!user()) {
              <hlm-field>
                <label hlmFieldLabel for="wizard-username">{{ 'common.userName' | t }}</label>
                <input
                  hlmInput
                  id="wizard-username"
                  autocomplete="off"
                  autocapitalize="none"
                  [ngModel]="userName()"
                  (ngModelChange)="userName.set($event)"
                />
                <p hlmFieldDescription>{{ 'easy.user.userNameHelp' | t }}</p>
                @if (taken()) {
                  <p class="text-sm text-destructive">{{ 'setup.users.duplicate' | t }}</p>
                }
              </hlm-field>
              <hlm-field>
                <label hlmFieldLabel for="wizard-password">{{ 'common.password' | t }}</label>
                <div class="flex gap-2">
                  <input
                    hlmInput
                    id="wizard-password"
                    class="min-w-0 flex-1"
                    autocomplete="new-password"
                    [type]="passwordShown() ? 'text' : 'password'"
                    [ngModel]="password()"
                    (ngModelChange)="password.set($event)"
                  />
                  <button hlmBtn variant="outline" type="button" (click)="generate()">
                    {{ 'easy.user.suggest' | t }}
                  </button>
                </div>
                <p hlmFieldDescription>{{ 'easy.user.passwordHelp' | t }}</p>
              </hlm-field>
            }
          }
          @case ('kind') {
            <app-choices [options]="kinds()" [value]="kind()" (chosen)="setKind($any($event))" />
            @if (kind() === 'CUSTOM') {
              <fieldset class="grid gap-3 rounded-lg border p-3">
                <legend class="px-1 text-sm font-medium">{{ 'easy.user.custom' | t }}</legend>
                @for (permission of grantable(); track permission) {
                  <label class="flex items-start gap-2 text-sm">
                    <hlm-checkbox
                      class="mt-0.5"
                      [checked]="custom().includes(permission)"
                      (checkedChange)="toggle(permission, $event)"
                    />
                    <span class="grid gap-0.5">
                      <span class="font-medium">{{ 'permissions.' + permission | t }}</span>
                      <span class="text-xs text-muted-foreground">{{
                        'permissionHelp.' + permission | t
                      }}</span>
                    </span>
                  </label>
                }
              </fieldset>
            }
          }
          @case ('libraries') {
            <ul class="grid max-h-72 gap-2 overflow-y-auto">
              @for (library of libraries(); track library.id) {
                <li>
                  <label class="flex items-start gap-2 rounded-lg border p-3 text-sm">
                    <hlm-checkbox
                      class="mt-0.5"
                      [checked]="levels()[library.id] !== 'none'"
                      [disabled]="library.visibleToAll"
                      (checkedChange)="setLibrary(library.id, $event)"
                    />
                    <span class="grid gap-0.5">
                      <span class="font-medium">{{ library.name }}</span>
                      @if (library.visibleToAll) {
                        <span class="text-xs text-muted-foreground">{{
                          'users.visibleToAll' | t
                        }}</span>
                      }
                    </span>
                  </label>
                </li>
              }
            </ul>
            <p class="text-xs text-muted-foreground">{{ 'easy.user.noFilter' | t }}</p>
          }
        }
      </app-guided>
    }
  `,
})
export class UserWizard implements OnInit {
  /** The user being changed; null to add one. */
  readonly user = input<User | null>(null);
  /** The server's users, for names already taken. */
  readonly users = input<User[]>([]);
  /** Every library but users' personal ones. */
  readonly libraries = input<AccessLibrary[]>([]);
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  private readonly auth = inject(AuthService);
  private readonly gql = inject(Gql);
  private readonly i18n = inject(I18n);

  protected readonly step = signal<StepId>('who');
  protected readonly displayName = signal('');
  protected readonly userName = signal('');
  protected readonly password = signal('');
  protected readonly passwordShown = signal(false);
  protected readonly kind = signal<UserKind>('ADULT');
  protected readonly custom = signal<Permission[]>([]);
  protected readonly levels = signal<AccessLevels>({});
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly done = signal(false);
  /** The user name proposed from their name, replaced while the user has not written another. */
  private proposed = '';

  protected readonly localAddress = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(
    window.location.hostname,
  );

  private readonly can = (permission: Permission) => this.auth.can(permission);

  protected readonly grantable = computed(() => PERMISSIONS.filter(this.can));

  private readonly ids = computed<StepId[]>(() => {
    const ids: StepId[] = ['who', 'kind'];
    // An administrator reaches every library.
    if (this.kind() !== 'ADMIN' && this.libraries().length > 0) ids.push('libraries');
    ids.push('summary');
    return ids;
  });

  protected readonly steps = computed<GuidedStep[]>(() => {
    this.i18n.language();
    return this.ids().map((id) => ({
      id,
      title: this.i18n.t(`easy.user.steps.${id}.title`),
      help: this.i18n.t(`easy.user.steps.${id}.help`),
    }));
  });

  protected readonly kinds = computed<Choice[]>(() => {
    this.i18n.language();
    const values: UserKind[] = [...PRESET_KINDS, 'CUSTOM'];
    // Only an administrator makes another.
    if (this.auth.isAdmin()) values.push('ADMIN');
    return values.map((value) => ({
      value,
      title: this.i18n.t(`easy.kinds.${value}.title`),
      help: this.i18n.t(`easy.kinds.${value}.help`),
    }));
  });

  protected readonly taken = computed(
    () =>
      !this.user() &&
      this.users().some((u) => u.userName.toLowerCase() === this.userName().trim().toLowerCase()),
  );

  protected readonly canContinue = computed(
    () =>
      this.user() !== null ||
      (this.userName().trim().length >= 3 && !this.taken() && this.password().length >= 8),
  );

  protected readonly shownName = computed(
    () => this.displayName().trim() || this.userName().trim(),
  );

  protected readonly summary = computed(() => {
    this.i18n.language();
    const name = this.shownName();
    const lines = [
      this.i18n.t(this.user() ? 'easy.user.summary.keeps' : 'easy.user.summary.creates', {
        name,
        userName: this.userName().trim(),
      }),
      this.i18n.t('easy.user.summary.kind', {
        name,
        kind: this.i18n.t(`easy.kinds.${this.kind()}.title`),
      }),
    ];
    const permissions = this.permissions();
    if (this.kind() !== 'ADMIN') {
      lines.push(
        permissions.length === 0
          ? this.i18n.t('easy.user.summary.listenOnly')
          : this.i18n.t('easy.user.summary.permissions', {
              permissions: permissions.map((p) => this.i18n.t(`permissions.${p}`)).join(', '),
            }),
      );
      const names = this.libraries()
        .filter((l) => this.levels()[l.id] !== 'none')
        .map((l) => l.name);
      lines.push(
        names.length > 0
          ? this.i18n.t('easy.user.summary.libraries', { names: names.join(', ') })
          : this.i18n.t('easy.user.summary.noLibraries'),
      );
    }
    if (this.user()?.pendingApproval) lines.push(this.i18n.t('easy.user.summary.approves'));
    return lines;
  });

  protected readonly instructions = computed(() =>
    this.i18n.t('easy.user.done.text', {
      address: window.location.origin,
      userName: this.userName().trim(),
      password: this.password(),
    }),
  );

  ngOnInit(): void {
    const user = this.user();
    if (!user) {
      this.levels.set(levelsOf(this.libraries(), [], []));
      return;
    }
    this.displayName.set(user.displayName ?? '');
    this.userName.set(user.userName);
    this.kind.set(kindOf(user.role, user.permissions, this.can));
    this.custom.set([...user.permissions]);
    this.levels.set(levelsOf(this.libraries(), user.libraryIds, user.readOnlyLibraryIds));
    // Their name is rarely what one comes to change; one waiting to be let in needs what they may do.
    this.step.set('kind');
  }

  protected go(step: string): void {
    this.error.set(null);
    this.step.set(step as StepId);
  }

  protected setDisplayName(name: string): void {
    this.displayName.set(name);
    if (this.user() || this.userName() !== this.proposed) return;
    this.proposed = suggestUserName(
      name,
      this.users().map((u) => u.userName),
    );
    this.userName.set(this.proposed);
  }

  protected generate(): void {
    this.password.set(suggestPassword());
    this.passwordShown.set(true);
  }

  protected setKind(kind: UserKind): void {
    // Choosing by hand starts from what the previous kind allowed.
    if (kind === 'CUSTOM' && this.kind() !== 'ADMIN') this.custom.set(this.permissions());
    this.kind.set(kind);
  }

  protected toggle(permission: Permission, on: boolean): void {
    this.custom.update((list) =>
      on ? [...list, permission] : list.filter((p) => p !== permission),
    );
  }

  protected setLibrary(id: string, on: boolean): void {
    this.levels.update((levels) => ({ ...levels, [id]: on ? 'upload' : 'none' }));
  }

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.instructions());
    toast.success(this.i18n.t('common.copied'));
  }

  protected async save(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      const user = this.user();
      const role = this.kind() === 'ADMIN' ? 'ADMIN' : 'USER';
      const permissions = this.permissions();
      if (user) {
        await this.gql.mutate(UpdateUserMutation, {
          id: user.id,
          input: {
            displayName: this.displayName().trim() || null,
            role,
            permissions,
            // Letting in one that waits for approval turns it on.
            isDisabled: user.pendingApproval ? false : user.isDisabled,
          },
        });
        if (role !== 'ADMIN')
          await this.gql.mutate(SetUserLibrariesMutation, {
            id: user.id,
            input: grantsOf(this.libraries(), this.levels()),
          });
        toast.success(this.i18n.t('users.saved'));
        this.saved.emit();
        return;
      }
      await this.gql.mutate(CreateUserMutation, {
        input: {
          userName: this.userName().trim(),
          password: this.password(),
          displayName: this.displayName().trim() || null,
          role,
          permissions,
          ...(role === 'ADMIN'
            ? { libraryIds: [], readOnlyLibraryIds: [] }
            : grantsOf(this.libraries(), this.levels())),
        },
      });
      this.done.set(true);
    } catch (error) {
      const apiError = ApiError.from(error);
      this.error.set(this.i18n.error(Object.values(apiError.fields)[0]?.[0] ?? apiError.code));
    } finally {
      this.busy.set(false);
    }
  }

  /** What the chosen kind allows: nothing to list for an administrator, who has everything. */
  private permissions(): Permission[] {
    const kind = this.kind();
    if (kind === 'ADMIN') return [];
    return kind === 'CUSTOM' ? this.custom() : permissionsOf(kind, this.can);
  }
}
