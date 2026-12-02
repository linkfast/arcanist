import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTrash2, lucideUserPlus } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmNativeSelectImports } from '@spartan-ng/helm/native-select';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { UserKind, suggestPassword, suggestUserName } from '../../shared/user-kinds';
import { DraftUser, SetupExtrasDraft } from './setup-extras';

/** "Who else will listen?": the easy wizard's users, each with what they are rather than a list of permissions. */
@Component({
  selector: 'app-setup-family',
  imports: [
    FormsModule,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmFieldImports,
    HlmInputImports,
    HlmNativeSelectImports,
    TranslatePipe,
  ],
  providers: [provideIcons({ lucideTrash2, lucideUserPlus })],
  host: { class: 'grid grid-cols-[minmax(0,1fr)] gap-3' },
  template: `
    @if (existing().length > 0) {
      <ul class="flex flex-wrap gap-2">
        @for (user of existing(); track user.userName) {
          <li class="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm">
            <span class="font-medium">{{ user.displayName || user.userName }}</span>
            @if (user.origin) {
              <span hlmBadge variant="secondary">{{
                'setup.users.migratedFrom' | t: { server: user.origin }
              }}</span>
            }
          </li>
        }
      </ul>
    }

    @for (user of draft().users(); track $index; let index = $index) {
      <div class="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-lg border p-4">
        <div class="grid gap-3 sm:grid-cols-2">
          <hlm-field>
            <label hlmFieldLabel [for]="'person-' + index">{{ 'easy.user.name' | t }}</label>
            <input
              hlmInput
              autocomplete="off"
              [id]="'person-' + index"
              [name]="'person-' + index"
              [ngModel]="user.displayName"
              (ngModelChange)="setName(index, user, $event)"
            />
          </hlm-field>
          <hlm-field>
            <label hlmFieldLabel [for]="'person-user-' + index">{{ 'common.userName' | t }}</label>
            <input
              hlmInput
              autocomplete="off"
              autocapitalize="none"
              [id]="'person-user-' + index"
              [name]="'person-user-' + index"
              [ngModel]="user.userName"
              (ngModelChange)="draft().updateUser(index, { userName: $event })"
            />
          </hlm-field>
        </div>
        <hlm-field>
          <label hlmFieldLabel [for]="'person-password-' + index">{{
            'common.password' | t
          }}</label>
          <div class="flex gap-2">
            <input
              hlmInput
              class="min-w-0 flex-1"
              autocomplete="new-password"
              [type]="shown().has(index) ? 'text' : 'password'"
              [id]="'person-password-' + index"
              [name]="'person-password-' + index"
              [ngModel]="user.password"
              (ngModelChange)="draft().updateUser(index, { password: $event })"
            />
            <button hlmBtn variant="outline" type="button" (click)="generate(index)">
              {{ 'easy.user.suggest' | t }}
            </button>
          </div>
          <p hlmFieldDescription>{{ 'easy.user.passwordHelp' | t }}</p>
        </hlm-field>
        <hlm-field>
          <label hlmFieldLabel [for]="'person-kind-' + index">{{ 'easy.setup.kind' | t }}</label>
          <hlm-native-select
            [id]="'person-kind-' + index"
            [value]="user.kind ?? 'ADULT'"
            (change)="setKind(index, $any($event.target).value)"
          >
            @for (kind of kinds; track kind) {
              <option hlmNativeSelectOption [value]="kind">
                {{ 'easy.kinds.' + kind + '.title' | t }}
              </option>
            }
          </hlm-native-select>
          <p hlmFieldDescription>{{ 'easy.kinds.' + (user.kind ?? 'ADULT') + '.help' | t }}</p>
        </hlm-field>
        @if (user.kind !== 'ADMIN' && restricted().length > 0) {
          <div class="grid gap-1 text-sm">
            <span class="text-muted-foreground">{{ 'setup.users.libraries' | t }}</span>
            @for (library of restricted(); track library) {
              <label class="flex items-center gap-2">
                <hlm-checkbox
                  [checked]="user.libraries.includes(library)"
                  (checkedChange)="toggleLibrary(index, library, $event)"
                />
                {{ library }}
              </label>
            }
          </div>
        }
        <button
          hlmBtn
          variant="ghost"
          size="sm"
          type="button"
          class="justify-self-start gap-1"
          (click)="remove(index)"
        >
          <ng-icon name="lucideTrash2" /> {{ 'common.remove' | t }}
        </button>
      </div>
    }

    <button hlmBtn variant="outline" type="button" class="justify-self-start gap-2" (click)="add()">
      <ng-icon name="lucideUserPlus" />
      {{ (draft().users().length > 0 ? 'easy.setup.another' : 'easy.setup.addPerson') | t }}
    </button>
    <p class="text-xs text-muted-foreground">{{ 'easy.setup.familyLater' | t }}</p>
  `,
})
export class SetupFamilyStep {
  private readonly i18n = inject(I18n);

  readonly draft = input.required<SetupExtrasDraft>();
  readonly adminName = input('');
  /** Users already on the server, and those an import brings (with `origin`). */
  readonly existing = input<{ userName: string; displayName?: string | null; origin?: string }[]>(
    [],
  );
  /** Libraries not visible to everyone: new users see them only when given. */
  readonly restricted = input<string[]>([]);

  protected readonly kinds: UserKind[] = ['ADULT', 'CHILD', 'LISTENER', 'ADMIN'];
  /** The passwords shown, to be copied: those suggested. */
  protected readonly shown = signal<ReadonlySet<number>>(new Set<number>());
  /** The user name proposed for each, replaced while the user has not written another. */
  private readonly proposed = new Map<number, string>();

  protected add(): void {
    this.draft().addUser();
    this.draft().updateUser(this.draft().users().length - 1, { kind: 'ADULT' });
  }

  protected remove(index: number): void {
    this.draft().removeUser(index);
    // Those after it move up: nothing stays shown or proposed for the wrong one.
    this.shown.set(new Set<number>());
    this.proposed.clear();
  }

  protected setName(index: number, user: DraftUser, name: string): void {
    const change: Partial<DraftUser> = { displayName: name };
    if (user.userName === (this.proposed.get(index) ?? '')) {
      const taken = [
        this.adminName(),
        ...this.existing().map((u) => u.userName),
        ...this.draft()
          .users()
          .filter((_, i) => i !== index)
          .map((u) => u.userName),
      ];
      const userName = suggestUserName(name, taken);
      this.proposed.set(index, userName);
      change.userName = userName;
    }
    this.draft().updateUser(index, change);
  }

  protected generate(index: number): void {
    this.draft().updateUser(index, { password: suggestPassword() });
    this.shown.update((shown) => new Set([...shown, index]));
  }

  protected setKind(index: number, kind: UserKind): void {
    this.draft().updateUser(index, { kind, admin: kind === 'ADMIN' });
  }

  protected toggleLibrary(index: number, library: string, on: boolean): void {
    const user = this.draft().users()[index];
    const libraries = on
      ? [...user.libraries, library]
      : user.libraries.filter((name) => name !== library);
    this.draft().updateUser(index, { libraries });
  }
}
