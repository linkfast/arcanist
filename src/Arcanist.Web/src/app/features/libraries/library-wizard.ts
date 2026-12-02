import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { ApiError } from '../../core/api/rest';
import { AuthService } from '../../core/auth/auth.service';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import type {
  LibrariesQuery as LibrariesResult,
  UserFieldsFragment as User,
} from '../../graphql/generated/graphql';
import {
  CreateLibraryMutation,
  CreateServerDirectoryMutation,
  ServerDirectoriesQuery,
  SetUserLibrariesMutation,
  UpdateLibraryMutation,
  UsersQuery,
} from '../../graphql/operations';
import { Choice, Choices } from '../../shared/choices';
import { DirectoryCreator, DirectoryLoader, FolderPicker } from '../../shared/folder-picker';
import { Guided, GuidedStep } from '../../shared/guided';

type Library = LibrariesResult['libraries'][number];
type StepId = 'folder' | 'name' | 'who' | 'updates' | 'summary';
type Who = 'ALL' | 'SOME';
/** KEEP: it is scanned in a way only the advanced form sets up, and stays so. */
type Updates = 'AUTO' | 'DAILY' | 'MANUAL' | 'KEEP';

const DAY = 24 * 60;

/** Creating a library, or changing one, a question at a time. */
@Component({
  selector: 'app-library-wizard',
  imports: [
    FormsModule,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmFieldImports,
    HlmInputImports,
    TranslatePipe,
    Choices,
    FolderPicker,
    Guided,
  ],
  host: { class: 'block min-w-0' },
  template: `
    <app-guided
      [steps]="steps()"
      [step]="step()"
      [finishLabel]="(library() ? 'common.save' : 'easy.library.finishCreate') | t"
      [canContinue]="canContinue()"
      [busy]="busy()"
      [error]="error()"
      [summary]="summary()"
      [jumpable]="library() !== null"
      (stepChange)="go($event)"
      (finished)="save()"
      (cancelled)="cancelled.emit()"
    >
      @switch (step()) {
        @case ('folder') {
          @if (folder() && !picking()) {
            <div class="grid gap-2">
              <code class="rounded-md bg-muted px-3 py-2 text-xs break-all">{{ folder() }}</code>
              <button
                hlmBtn
                variant="outline"
                size="sm"
                type="button"
                class="justify-self-start"
                (click)="picking.set(true)"
              >
                {{ 'libraries.changeFolder' | t }}
              </button>
            </div>
          } @else if (auth.isAdmin()) {
            <app-folder-picker
              [load]="loadDirectories"
              [create]="createDirectory"
              (picked)="pick($event)"
              (cancelled)="picking.set(false)"
            />
          } @else {
            <hlm-field>
              <label hlmFieldLabel for="wizard-folder">{{ 'folderPicker.typePath' | t }}</label>
              <input
                hlmInput
                id="wizard-folder"
                class="font-mono text-xs"
                [ngModel]="folder()"
                (ngModelChange)="setFolder($event)"
              />
            </hlm-field>
          }
          <p class="text-xs text-muted-foreground">{{ 'easy.library.filesSafe' | t }}</p>
        }
        @case ('name') {
          <hlm-field>
            <label hlmFieldLabel for="wizard-name">{{ 'libraries.name' | t }}</label>
            <input
              hlmInput
              id="wizard-name"
              autocomplete="off"
              [ngModel]="name()"
              (ngModelChange)="name.set($event)"
            />
          </hlm-field>
        }
        @case ('who') {
          <app-choices [options]="whoChoices()" [value]="who()" (chosen)="who.set($any($event))" />
          @if (who() === 'SOME') {
            @if (!canGrant()) {
              <p class="text-sm text-muted-foreground">{{ 'easy.library.noManageUsers' | t }}</p>
            } @else if (people().length === 0) {
              <p class="text-sm text-muted-foreground">{{ 'easy.library.noPeople' | t }}</p>
            } @else {
              <fieldset class="grid gap-2">
                <legend class="mb-2 text-sm font-medium">
                  {{ 'easy.library.pickPeople' | t }}
                </legend>
                @for (person of people(); track person.id) {
                  <label class="flex items-center gap-2 text-sm">
                    <hlm-checkbox
                      [checked]="chosen().has(person.id)"
                      (checkedChange)="choose(person.id, $event)"
                    />
                    {{ person.displayName || person.userName }}
                  </label>
                }
              </fieldset>
              <p class="text-xs text-muted-foreground">{{ 'easy.library.adminsAlways' | t }}</p>
            }
          }
        }
        @case ('updates') {
          <app-choices
            [options]="updateChoices()"
            [value]="updates()"
            (chosen)="updates.set($any($event))"
          />
        }
      }
    </app-guided>
  `,
})
export class LibraryWizard implements OnInit {
  /** The library being changed; null to create one. */
  readonly library = input<Library | null>(null);
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  protected readonly auth = inject(AuthService);
  private readonly gql = inject(Gql);
  private readonly i18n = inject(I18n);

  protected readonly step = signal<StepId>('folder');
  protected readonly folder = signal('');
  protected readonly name = signal('');
  protected readonly who = signal<Who>('ALL');
  protected readonly updates = signal<Updates>('AUTO');
  protected readonly picking = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  /** The server's users who are not administrators (those reach every library). */
  protected readonly people = signal<User[]>([]);
  protected readonly chosen = signal<ReadonlySet<string>>(new Set<string>());
  protected readonly canGrant = computed(() => this.auth.can('MANAGE_USERS'));
  /** The library the wizard created: saving again after a failure changes it instead of making another. */
  private created: string | null = null;
  /** The name proposed from the folder, replaced when another folder is chosen. */
  private proposed = '';

  /** Whether changes can be noticed by themselves: a folder is watched, Ultimate Cloud tells. */
  private readonly watchable = computed(() => {
    const kinds = (this.library()?.sources ?? []).map((s) => s.kind);
    return kinds.every((k) => k === 'LOCAL') || kinds.every((k) => k === 'ULTIMATE_CLOUD');
  });

  private readonly ids = computed<StepId[]>(() =>
    this.library()
      ? ['name', 'who', 'updates', 'summary']
      : ['folder', 'name', 'who', 'updates', 'summary'],
  );

  protected readonly steps = computed<GuidedStep[]>(() => {
    this.i18n.language();
    return this.ids().map((id) => ({
      id,
      title: this.i18n.t(`easy.library.steps.${id}.title`),
      help: this.i18n.t(`easy.library.steps.${id}.help`),
    }));
  });

  protected readonly whoChoices = computed(() => this.choices('who', ['ALL', 'SOME']));

  protected readonly updateChoices = computed(() => {
    const values: Updates[] = [];
    if (this.watchable()) values.push('AUTO');
    values.push('DAILY', 'MANUAL');
    if (this.library() && this.initialUpdates() === 'KEEP') values.push('KEEP');
    return this.choices('updates', values);
  });

  protected readonly canContinue = computed(() => {
    switch (this.step()) {
      case 'folder':
        return this.folder().trim() !== '';
      case 'name':
        return this.name().trim() !== '';
      default:
        return this.name().trim() !== '' && (this.library() !== null || this.folder() !== '');
    }
  });

  protected readonly summary = computed(() => {
    this.i18n.language();
    const lines = [
      this.i18n.t(this.library() ? 'easy.library.summary.keeps' : 'easy.library.summary.creates', {
        name: this.name().trim(),
        folder: this.folder(),
      }),
    ];
    if (this.who() === 'ALL') lines.push(this.i18n.t('easy.library.summary.all'));
    else {
      const names = this.people()
        .filter((p) => this.chosen().has(p.id))
        .map((p) => p.displayName || p.userName);
      lines.push(
        names.length > 0
          ? this.i18n.t('easy.library.summary.some', { names: names.join(', ') })
          : this.i18n.t('easy.library.summary.admins'),
      );
    }
    lines.push(this.i18n.t(`easy.library.summary.${this.updates()}`));
    if (!this.library()) lines.push(this.i18n.t('easy.library.summary.scan'));
    return lines;
  });

  protected readonly loadDirectories: DirectoryLoader = async (path) =>
    (await this.gql.query(ServerDirectoriesQuery, { path })).serverDirectories;

  protected readonly createDirectory: DirectoryCreator = async (parent, name) =>
    (await this.gql.mutate(CreateServerDirectoryMutation, { input: { parent, name } }))
      .createServerDirectory;

  async ngOnInit(): Promise<void> {
    const library = this.library();
    if (library) {
      this.step.set('name');
      this.name.set(library.name);
      this.who.set(library.visibleToAll ? 'ALL' : 'SOME');
      this.updates.set(this.initialUpdates());
    } else if (!this.watchable()) this.updates.set('DAILY');

    if (!this.canGrant()) return;
    try {
      const users = (await this.gql.query(UsersQuery)).users.filter((u) => u.role !== 'ADMIN');
      this.people.set(users);
      if (library && !library.visibleToAll)
        this.chosen.set(new Set(users.filter((u) => has(u, library.id)).map((u) => u.id)));
    } catch (error) {
      this.error.set(this.i18n.error(ApiError.from(error).code));
    }
  }

  protected go(step: string): void {
    this.error.set(null);
    this.picking.set(false);
    this.step.set(step as StepId);
  }

  protected pick(path: string): void {
    this.picking.set(false);
    this.setFolder(path);
  }

  /** The folder, and a name proposed from it while the user has not written their own. */
  protected setFolder(path: string): void {
    this.folder.set(path);
    if (this.name() !== this.proposed) return;
    this.proposed = path.split(/[\\/]/).filter(Boolean).pop() ?? '';
    this.name.set(this.proposed);
  }

  protected choose(id: string, on: boolean): void {
    const next = new Set(this.chosen());
    if (on) next.add(id);
    else next.delete(id);
    this.chosen.set(next);
  }

  protected async save(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      const library = this.library();
      const updates = this.updates();
      const schedule =
        updates === 'KEEP' && library
          ? {
              scanIntervalMinutes: library.scanIntervalMinutes ?? null,
              watchForChanges: library.watchForChanges,
            }
          : {
              // A daily scan too: folders on a network do not always tell what changed.
              scanIntervalMinutes: updates === 'MANUAL' ? null : DAY,
              watchForChanges: updates === 'AUTO',
            };
      const input = { name: this.name().trim(), visibleToAll: this.who() === 'ALL', ...schedule };
      const existing = library?.id ?? this.created;
      let id: string;
      if (existing) {
        await this.gql.mutate(UpdateLibraryMutation, { id: existing, input });
        id = existing;
      } else {
        id = (
          await this.gql.mutate(CreateLibraryMutation, {
            input: { ...input, sources: [{ location: this.folder().trim() }] },
          })
        ).createLibrary.id;
        this.created = id;
      }
      if (this.who() === 'SOME' && this.canGrant()) await this.grant(id);
      toast.success(this.i18n.t('libraries.saved'));
      this.saved.emit();
    } catch (error) {
      const apiError = ApiError.from(error);
      this.error.set(this.i18n.error(Object.values(apiError.fields)[0]?.[0] ?? apiError.code));
    } finally {
      this.busy.set(false);
    }
  }

  /** Gives the library to those chosen and takes it from the others, leaving the rest of their access as it is. */
  private async grant(libraryId: string): Promise<void> {
    for (const user of this.people()) {
      const wanted = this.chosen().has(user.id);
      if (wanted === has(user, libraryId)) continue;
      const result = await this.gql.mutate(SetUserLibrariesMutation, {
        id: user.id,
        input: {
          libraryIds: wanted
            ? [...user.libraryIds, libraryId]
            : user.libraryIds.filter((l) => l !== libraryId),
          readOnlyLibraryIds: user.readOnlyLibraryIds.filter((l) => wanted || l !== libraryId),
        },
      });
      this.people.update((people) =>
        people.map((p) => (p.id === user.id ? { ...p, ...result.setUserLibraries } : p)),
      );
    }
  }

  private initialUpdates(): Updates {
    const library = this.library();
    if (!library) return 'AUTO';
    const interval = library.scanIntervalMinutes ?? null;
    if (library.watchForChanges) return interval === null || interval === DAY ? 'AUTO' : 'KEEP';
    if (interval === null) return 'MANUAL';
    return interval === DAY ? 'DAILY' : 'KEEP';
  }

  private choices(group: 'who' | 'updates', values: string[]): Choice[] {
    this.i18n.language();
    return values.map((value) => ({
      value,
      title: this.i18n.t(`easy.library.${group}.${value}.title`),
      help: this.i18n.t(`easy.library.${group}.${value}.help`),
    }));
  }
}

function has(user: User, libraryId: string): boolean {
  return user.libraryIds.includes(libraryId) || user.readOnlyLibraryIds.includes(libraryId);
}
