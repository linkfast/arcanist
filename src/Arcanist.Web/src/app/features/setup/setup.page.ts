import { Edition } from '../../core/server/edition';
import { Panel, PanelModeName } from '../../core/server/panel-mode';
import { Choice, Choices } from '../../shared/choices';
import { SetupFamilyStep } from './setup-family';
import { NgTemplateOutlet } from '@angular/common';
import { Brand } from '../../shared/brand';
import { LegalTerms, LegalTermsView } from '../../shared/legal-terms';
import { PrivacyChoice, PrivacyLevel } from '../../shared/privacy-level';
import {
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowRightLeft,
  lucideCheck,
  lucideFolderPlus,
  lucideImport,
  lucidePlus,
  lucideServer,
  lucideTrash2,
  lucideX,
} from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmNativeSelectImports } from '@spartan-ng/helm/native-select';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { HlmRadioGroupImports } from '@spartan-ng/helm/radio-group';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmSwitchImports } from '@spartan-ng/helm/switch';
import {
  ApiError,
  DatabaseProvider,
  ExternalServicesMode,
  OnlineServicesChoice,
  RatingMode,
  SetupFfmpegCheck,
  SetupFfmpegDownload,
  SetupStatus,
} from '../../core/api/rest';
import { AuthService } from '../../core/auth/auth.service';
import { Gql } from '../../core/graphql/gql.service';
import { I18n, Language, TranslatePipe } from '../../core/i18n/i18n';
import { SetupService } from '../../core/setup/setup.service';
import type {
  ArcanistImportJobFieldsFragment as ArcanistImportJob,
  DlnaImportJobFieldsFragment as DlnaImportJob,
  MstreamImportJobFieldsFragment as MstreamImportJob,
  ScanJobFieldsFragment as ScanJob,
} from '../../graphql/generated/graphql';
import {
  ArcanistImportsQuery,
  CreateLibraryMutation,
  CreateServerDirectoryMutation,
  DlnaImportsQuery,
  FfmpegQuery,
  InstallFfmpegMutation,
  LibrariesQuery,
  MstreamImportsQuery,
  ReconfigureServerMutation,
  SetOpenSourceModeMutation,
  ScanJobsQuery,
  ServerConfigurationQuery,
  ServerDirectoriesQuery,
  SetupExtrasQuery,
  AnalyzeMstreamFolderMutation,
  AnalyzeMstreamServerMutation,
  ImportMstreamMutation,
} from '../../graphql/operations';
import {
  DlnaBrowseApi,
  DlnaImportChoice,
  DlnaImportForm,
  startDlnaImport,
} from '../import/dlna-import';
import {
  ArcanistImportJobView,
  arcanistImportActive,
  arcanistTargets,
  panelArcanistApi,
  startArcanistImport,
} from '../import/arcanist-migration';
import {
  ArcanistImportApi,
  ArcanistImportDraft,
  ArcanistImportForm,
} from '../../shared/arcanist-import';

import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import {
  ExtraFailure,
  SetupExtrasDraft,
  WIZARD_EXTENSIONS,
  applySetupExtras,
} from './setup-extras';
import type { SecondFactorPairing } from '../../core/auth/auth.service';
import { RequireSecondFactor, SecondFactorSetup } from '../../shared/second-factor-setup';
import { SetupUltimateStep } from './setup-ultimate';
import { SetupAddonsStep, SetupP2PStep, SetupUsersStep } from './setup-steps';
import { SetupRestoreDialog, SetupRestoring } from './setup-restore';
import { DirectoryCreator, DirectoryLoader, FolderPicker } from '../../shared/folder-picker';
import { BytesPipe, CountPipe } from '../../shared/format';
import {
  MstreamImportDraft,
  MstreamImportForm,
  MstreamSourceInput,
  NewLibrary,
} from '../../shared/mstream-import';

type Step =
  | 'code'
  | 'welcome'
  | 'terms'
  | 'database'
  | 'admin'
  | 'import'
  | 'libraries'
  | 'users'
  | 'media'
  | 'ratings'
  | 'privacy'
  | 'p2p'
  | 'ultimate'
  | 'addons'
  | 'review'
  | 'secondFactor'
  | 'progress';

interface DraftLibrary {
  name: string;
  folders: string[];
  visibleToAll: boolean;
  /**
   * The import it was made for (`mstream:<vpath>`, `dlna`, `arcanist:<folder>`), the folder chosen there, and what
   * the step shows about it.
   */
  origin?: { key: string; folder: string; label: string };
}

type ImportKind = 'mstream' | 'dlna' | 'arcanist';

/** The wizard's answers, kept in this tab while setting up so a reload goes on where it was. */
const DRAFT_KEY = 'arcanist.setupDraft';

/** A library the server already has, shown when the wizard runs again. */
interface ExistingLibrary {
  name: string;
  visibleToAll: boolean;
  locations: string[];
}

/** How often the last screen refreshes the first scans and the imports. */
const PROGRESS_MS = 1500;

@Component({
  selector: 'app-setup-page',
  imports: [
    FormsModule,
    NgIcon,
    BrnDialogContent,
    HlmCardImports,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    HlmNativeSelectImports,
    HlmRadioGroupImports,
    HlmSwitchImports,
    HlmCheckboxImports,
    SetupUsersStep,
    SetupP2PStep,
    SetupAddonsStep,
    RequireSecondFactor,
    SecondFactorSetup,
    SetupUltimateStep,
    SetupRestoreDialog,
    SetupRestoring,
    PrivacyLevel,
    Brand,
    DlnaImportForm,
    HlmAlertImports,
    HlmBadgeImports,
    HlmDialogImports,
    HlmSpinnerImports,
    HlmProgressImports,
    TranslatePipe,
    FolderPicker,
    MstreamImportForm,
    ArcanistImportForm,
    ArcanistImportJobView,
    LegalTermsView,
    CountPipe,
    BytesPipe,
    Choices,
    SetupFamilyStep,
    NgTemplateOutlet,
  ],
  providers: [
    provideIcons({
      lucideArrowRightLeft,
      lucideCheck,
      lucideFolderPlus,
      lucideImport,
      lucidePlus,
      lucideServer,
      lucideTrash2,
      lucideX,
    }),
  ],
  templateUrl: './setup.page.html',
})
export class SetupPage implements OnInit {
  protected readonly i18n = inject(I18n);
  private readonly setup = inject(SetupService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly gql = inject(Gql);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Run again on a server already set up (from Settings): only its answers (language, libraries to add, ffmpeg,
   * ratings, online services and anonymous statistics); the database, the account and the users stay.
   */
  protected readonly reconfigure = inject(ActivatedRoute).snapshot.data['reconfigure'] === true;

  protected readonly status = signal<SetupStatus | null>(null);
  protected readonly step = signal<Step>('welcome');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly fieldErrors = signal<Record<string, string[]>>({});
  /** Restoring a server from a backup instead of setting it up: the dialog, then the wait while it restarts. */
  protected readonly restoreOpen = signal(false);
  protected readonly restoring = signal(false);

  protected restoreStarted(): void {
    this.restoreOpen.set(false);
    this.restoring.set(true);
  }

  /** Bringing another Arcanist instead of restoring a backup: once the account exists, its dialog opens. */
  private arcanistOnImport = false;

  protected restoreMigrate(): void {
    this.restoreOpen.set(false);
    this.arcanistOnImport = true;
    toast.info(this.i18n.t('setup.restore.migrateNext'));
    void this.next();
  }

  private readonly panel = inject(Panel);
  /** The easy wizard (proposed) asks the little it needs; the advanced one, everything. */
  protected readonly panelMode = signal<PanelModeName>('EASY');
  protected readonly easy = computed(() => this.panelMode() === 'EASY');
  /** In the easy wizard, whether ffmpeg is downloaded on finishing when the server has none. */
  protected downloadFfmpegOnFinish = true;

  protected readonly modeChoices = computed<Choice[]>(() => {
    this.i18n.language();
    return ['EASY', 'ADVANCED'].map((value) => ({
      value,
      title: this.i18n.t(`easy.panel.${value}.title`),
      help: this.i18n.t(`easy.setup.mode.${value}`),
    }));
  });

  protected async chooseMode(mode: PanelModeName): Promise<void> {
    this.panelMode.set(mode);
    this.extras.describeUsers(mode === 'EASY');
    if (!this.reconfigure) {
      // Each wizard's own defaults for what only the advanced one asks.
      this.requireSecondFactor = mode === 'ADVANCED';
      if (mode === 'EASY') {
        this.provider = 'SQLITE';
        this.connectionString = '';
      }
    }
    this.error.set(null);
    await this.loadTermsIfShown('welcome');
    this.persist();
  }

  /** The easy wizard asks for the terms where it starts. */
  private async loadTermsIfShown(step: Step): Promise<void> {
    const shown = step === 'terms' || (step === 'welcome' && this.easy() && !this.reconfigure);
    if (shown && this.terms()?.language !== this.i18n.language()) await this.loadTerms();
  }

  /** Where a step's title and description are: the easy wizard words some of them its own way. */
  protected stepKey(step: Step = this.step()): string {
    const own = this.easy() && ['welcome', 'libraries', 'users', 'review'].includes(step);
    return (own ? 'easy.setup.steps.' : 'setup.steps.') + step;
  }

  /** The step that has what another asks, in the wizard being shown. */
  private shownStep(step: Step): Step {
    if (!this.easy() || this.steps().includes(step)) return step;
    if (step === 'import') return 'libraries';
    if (step === 'terms') return 'welcome';
    return ['code', 'secondFactor', 'progress'].includes(step) ? step : 'review';
  }

  protected readonly steps = computed<Step[]>(() => {
    if (this.easy()) {
      if (this.reconfigure) return ['welcome', 'libraries', 'users', 'review'];
      const short: Step[] = ['welcome', 'admin', 'libraries', 'users', 'review'];
      return this.status()?.requiresCode ? ['code', ...short] : short;
    }
    if (this.reconfigure)
      return [
        'welcome',
        'import',
        'libraries',
        'users',
        'media',
        'ratings',
        'privacy',
        'p2p',
        'ultimate',
        'addons',
        'review',
      ];
    const status = this.status();
    const steps: Step[] = [
      'welcome',
      'terms',
      'database',
      'admin',
      'import',
      'libraries',
      'users',
      'media',
      'ratings',
      'privacy',
      'p2p',
      'ultimate',
      'addons',
      'review',
    ];
    return status?.requiresCode ? ['code', ...steps] : steps;
  });
  protected readonly stepIndex = computed(() => this.steps().indexOf(this.step()));

  // Answers
  protected code = '';
  protected provider: DatabaseProvider = 'SQLITE';
  protected connectionString = '';
  protected readonly databaseTest = signal<{ success: boolean; error: string | null } | null>(null);
  protected userName = '';
  protected displayName = '';
  protected password = '';
  protected passwordConfirmation = '';
  /** Everyone signs in with a second factor: recommended, so it starts on. */
  protected requireSecondFactor = true;
  /** How the administrator pairs theirs, right after setup. */
  protected readonly secondFactorPairing = signal<SecondFactorPairing | null>(null);
  protected readonly libraries = signal<DraftLibrary[]>([
    { name: '', folders: [], visibleToAll: true },
  ]);
  /** Running the wizard again: the libraries the server already has (changed in Libraries, not here). */
  protected readonly existingLibraries = signal<ExistingLibrary[]>([]);
  /** Users, P2P network, extensions and player: applied once signed in, with the panel's operations. */
  protected readonly extras = new SetupExtrasDraft();
  protected readonly existingUsers = signal<
    { userName: string; displayName?: string | null; role: string }[]
  >([]);
  /** What could not be applied at the end. */
  protected readonly extrasFailures = signal<ExtraFailure[]>([]);
  /** No statistics leave the server. */
  protected noTelemetry = false;
  /** Only open source components: closed source ones neither install nor run, until it is turned off. */
  protected openSourceOnly = false;
  private readonly edition = inject(Edition);
  protected externalServices: ExternalServicesMode = 'ALL';

  /**
   * A privacy level (or a combination in between): without outside services the online services go off, and back
   * on (as the wizard starts) when they are allowed again; without telemetry, no anonymous statistics.
   */
  protected setPrivacy(choice: PrivacyChoice): void {
    const wasAllowed = this.externalServices === 'ALL';
    this.noTelemetry = choice.noTelemetry;
    this.externalServices = choice.externalServices;
    if (this.externalServices !== 'ALL')
      for (const key of this.onlineServiceKeys) this.onlineServices[key] = false;
    else if (!wasAllowed) for (const key of this.onlineServiceKeys) this.onlineServices[key] = true;
    if (this.statisticsForced()) this.shareStatistics = 'no';
    else if (this.easy()) this.shareStatistics = 'yes';
  }

  /** Anonymous statistics cannot be sent with these choices. */
  protected statisticsForced(): boolean {
    return this.noTelemetry || this.externalServices === 'NONE';
  }

  /** Libraries not visible to everyone, by name: new users see them only when given. */
  protected restrictedLibraries(): string[] {
    return [
      ...this.existingLibraries()
        .filter((l) => !l.visibleToAll)
        .map((l) => l.name),
      ...this.libraries()
        .filter((l) => !l.visibleToAll && l.folders.length > 0 && l.name.trim())
        .map((l) => l.name.trim()),
    ];
  }

  /** Who listens, for the easy wizard's last step: those the server already has (running it again), then the new. */
  protected peopleSummary(): string {
    const me = this.auth.user()?.userName;
    const existing = this.reconfigure
      ? this.existingUsers()
          .filter((u) => u.userName !== me)
          .map((u) => u.displayName || u.userName)
      : [];
    return [...existing, this.usersSummary()].filter(Boolean).join(', ');
  }

  /** The privacy choices, for the review step. */
  protected privacySummary(): string {
    const parts: string[] = [];
    if (this.noTelemetry) parts.push(this.i18n.t('setup.privacy.noTelemetry'));
    if (this.externalServices === 'NONE') parts.push(this.i18n.t('setup.privacy.noExternal'));
    if (this.externalServices === 'ULTIMATE_CLOUD_ONLY')
      parts.push(this.i18n.t('setup.privacy.cloudOnly'));
    return parts.join(' · ');
  }

  /** Libraries with a folder, which the wizard will create. */
  protected newLibraryCount(): number {
    return this.libraries().filter((l) => l.folders.length > 0).length;
  }

  protected usersSummary(): string {
    const created = this.extras
      .users()
      .filter((u) => u.userName.trim())
      .map((u) =>
        this.easy() && u.kind
          ? `${u.userName.trim()} (${this.i18n.t(`easy.kinds.${u.kind}.title`)})`
          : u.userName.trim(),
      );
    const imported = this.importedUsers();
    const migrated = imported.length
      ? [
          `${imported.map((u) => u.userName).join(', ')} (${this.i18n.t('setup.users.migratedFrom', { server: imported[0].origin })})`,
        ]
      : [];
    return [...created, ...migrated].join(', ');
  }

  /** The P2P, extension and player choices, for the review step. */
  protected addonsSummary(): string {
    const parts = WIZARD_EXTENSIONS.filter((id) => this.extras.extensions[id]).map((id) =>
      this.i18n.t('setup.addons.extensions.' + id + '.name'),
    );
    const urls = this.extras.extensionUrls().filter((u) => u.trim()).length;
    if (urls) parts.push(this.i18n.t('setup.review.extensionUrls', { count: urls }));
    if (this.extras.playerUrl.trim()) parts.push(this.i18n.t('setup.review.player'));
    return parts.join(', ');
  }
  protected shareStatistics: 'yes' | 'no' | null = 'yes';
  /** The terms and the disclaimer, in the wizard's language, and whether they were accepted. */
  protected readonly terms = signal<LegalTerms | null>(null);
  protected termsAccepted = false;

  private async loadTerms(): Promise<void> {
    try {
      this.terms.set(await this.setup.legalTerms(this.i18n.language()));
    } catch (error) {
      this.error.set(this.i18n.error(ApiError.from(error).code));
    }
  }

  /** Another server to bring music, users and their data from. */
  protected migrateFrom: 'none' | ImportKind = 'none';
  protected readonly importKinds: ImportKind[] = ['arcanist', 'mstream', 'dlna'];
  protected readonly importIcons: Record<ImportKind, string> = {
    arcanist: 'lucideArrowRightLeft',
    mstream: 'lucideImport',
    dlna: 'lucideServer',
  };
  /** The import whose dialog is open; each can be opened again to change it. */
  protected readonly importDialog = signal<ImportKind | null>(null);
  /** The copy chosen from a DLNA server; it starts once the server is set up (or at the end, running the wizard again). */
  protected readonly dlnaChoice = signal<DlnaImportChoice | null>(null);
  /** A DLNA copy was started at the end: it goes on in Import. */
  protected readonly dlnaStarted = signal(false);
  /** Running the wizard again: the folders of the libraries the server has, for imports to go into. */
  protected readonly existingSources = signal<{ id: string; label: string; local: boolean }[]>([]);
  protected localSources(): { id: string; label: string }[] {
    return this.existingSources().filter((s) => s.local);
  }

  /** Before there is an account, media servers are read through the setup API. */
  protected readonly setupDlnaApi: DlnaBrowseApi = {
    search: () => this.setup.dlnaServers(),
    describe: (location) => this.setup.dlnaServer(location),
    browse: (location, folderId) => this.setup.dlnaBrowse(location, folderId),
  };

  protected dlnaFolders(choice: DlnaImportChoice): string {
    return choice.folders.map((f) => f.title).join(', ');
  }

  /** Where the copy goes: the new library's folder, or the chosen library folder. */
  protected dlnaPlace(choice: DlnaImportChoice): string {
    return (
      choice.newLibraryPath ??
      this.existingSources().find((s) => s.id === choice.sourceId)?.label ??
      ''
    );
  }

  protected chooseDlna(choice: DlnaImportChoice): void {
    this.dlnaChoice.set(choice);
    this.migrateFrom = 'dlna';
    this.importDialog.set(null);
    this.importChanged();
    this.persist();
  }

  private importChanged(): void {
    if (this.easy() && !this.reconfigure) this.mergeImportLibraries();
  }

  protected openImport(kind: ImportKind | 'none'): void {
    if (kind !== 'none') this.importDialog.set(kind);
  }

  /** Whether the answers of an import's dialog are enough to choose it. */
  protected importReady(kind: ImportKind): boolean {
    if (kind === 'mstream') return this.mstream.analysis() !== null && this.mstream.complete();
    if (kind === 'arcanist') return this.arcanist.analysis() !== null && this.arcanist.complete();
    return this.dlnaChoice() !== null;
  }

  protected chooseImport(kind: ImportKind): void {
    if (!this.importReady(kind)) return;
    this.migrateFrom = kind;
    this.importDialog.set(null);
    this.error.set(null);
    this.importChanged();
    this.persist();
  }

  protected clearImport(): void {
    this.migrateFrom = 'none';
    this.importChanged();
    this.persist();
  }

  /** What the chosen import brings, in a line. */
  protected importSummary(): string {
    switch (this.migrateFrom) {
      case 'mstream':
        return this.i18n.t(
          this.mstream.importUsers
            ? 'setup.review.mstreamWithUsers'
            : 'setup.review.mstreamWithoutUsers',
          { count: this.mstream.libraryInputs().length },
        );
      case 'dlna': {
        const choice = this.dlnaChoice();
        return choice
          ? this.i18n.t('setup.import.dlnaSummary', {
              server: choice.serverName,
              folders: this.dlnaFolders(choice),
            })
          : '';
      }
      case 'arcanist':
        return this.i18n.t('setup.import.arcanistSummary', {
          server: this.arcanist.analysis()?.serverName ?? '',
          libraries: this.arcanist.libraries().filter((l) => l.include).length,
          users: this.arcanist.users().length,
        });
      default:
        return this.i18n.t('setup.review.importNone');
    }
  }

  /** The users the import brings (one named like the administrator is the administrator). */
  protected importedUsers(): {
    userName: string;
    displayName?: string | null;
    role: string;
    origin: string;
  }[] {
    const admin = this.userName.trim().toLowerCase();
    if (this.migrateFrom === 'arcanist') {
      const analysis = this.arcanist.analysis();
      const chosen = new Set(this.arcanist.users());
      return (analysis?.users ?? [])
        .filter((u) => chosen.has(u.id) && u.userName.toLowerCase() !== admin && !u.exists)
        .map((u) => ({
          userName: u.userName,
          displayName: u.displayName,
          role: this.arcanist.permissions ? u.role : 'USER',
          origin: analysis?.serverName || 'Arcanist',
        }));
    }
    if (this.migrateFrom !== 'mstream' || !this.mstream.importUsers) return [];
    return (this.mstream.analysis()?.users ?? [])
      .filter((u) => u.userName.toLowerCase() !== admin && !u.exists)
      .map((u) => ({
        userName: u.userName,
        role: u.isAdmin ? 'ADMIN' : 'USER',
        origin: 'mStream',
      }));
  }

  /** Another Arcanist to bring over, read through the setup API before there is an account. */
  protected readonly arcanist = new ArcanistImportDraft();
  private readonly panelArcanist = panelArcanistApi(this.gql);
  protected readonly arcanistApi: ArcanistImportApi = {
    servers: () => (this.reconfigure ? this.panelArcanist.servers() : this.setup.arcanistServers()),
    analyze: (input) =>
      this.reconfigure ? this.panelArcanist.analyze(input) : this.setup.analyzeArcanist(input),
  };
  /** Running the wizard again: the libraries a migration can copy into. */
  protected readonly arcanistTargets = signal<{ id: string; label: string }[]>([]);
  protected readonly mstream = new MstreamImportDraft();
  protected readonly analyzeMstream = async (source: MstreamSourceInput) =>
    !this.reconfigure
      ? this.setup.analyzeMstream(source)
      : source.server
        ? (await this.gql.mutate(AnalyzeMstreamServerMutation, { input: source.server }))
            .analyzeMstreamServer
        : (await this.gql.mutate(AnalyzeMstreamFolderMutation, { folder: source.folder ?? '' }))
            .analyzeMstreamFolder;
  protected ffmpegPath = '';
  protected ratingMode: RatingMode = 'STAR';
  /** On unless the user turns them off (or the privacy level does): each says what it sends. */
  protected readonly onlineServices: OnlineServicesChoice = {
    musicBrainz: true,
    acoustId: true,
    coverArtArchive: true,
    lyrics: true,
  };
  protected readonly onlineServiceKeys = [
    'musicBrainz',
    'acoustId',
    'coverArtArchive',
    'lyrics',
  ] as const;

  /** Names of the online services turned on, for the review step. */
  protected enabledOnlineServices(): string {
    return this.onlineServiceKeys
      .filter((key) => this.onlineServices[key])
      .map((key) => this.i18n.t(`setup.privacy.services.${key}.name`))
      .join(', ');
  }

  /** What the server finds by itself, shown when the step opens. */
  protected readonly ffmpegDetected = signal<SetupFfmpegCheck | null>(null);
  /** Result of checking the path the user typed. */
  protected readonly ffmpegCheck = signal<SetupFfmpegCheck | null>(null);
  /** Whether ffmpeg can be downloaded here, and how its download goes (null until known). */
  protected readonly ffmpegDownload = signal<SetupFfmpegDownload | null>(null);
  protected readonly ffmpegDownloading = computed(() =>
    ['DOWNLOADING', 'INSTALLING'].includes(this.ffmpegDownload()?.progress.state ?? ''),
  );
  protected readonly ffmpegDownloadPercent = computed(() => {
    const progress = this.ffmpegDownload()?.progress;
    return progress?.totalBytes
      ? Math.round((progress.bytesReceived / progress.totalBytes) * 100)
      : 0;
  });

  // Last screen: the first scans and the import, once the server is set up
  protected readonly scanJobs = signal<ScanJob[]>([]);
  protected readonly libraryNames = signal<Record<string, string>>({});
  protected readonly importJob = signal<MstreamImportJob | null>(null);
  protected readonly dlnaJob = signal<DlnaImportJob | null>(null);
  protected readonly arcanistJob = signal<ArcanistImportJob | null>(null);
  /** An import was started with setup: the panel waits until it ends. */
  protected importing = false;
  private readonly progressLoaded = signal(false);
  protected readonly finished = computed(() => {
    const mstream = this.importJob();
    const dlna = this.dlnaJob();
    const arcanist = this.arcanistJob();
    return (
      this.progressLoaded() &&
      this.scanJobs().every((job) => job.status !== 'QUEUED' && job.status !== 'RUNNING') &&
      (!this.importing ||
        ((mstream === null || mstream.status === 'COMPLETED' || mstream.status === 'FAILED') &&
          (dlna === null || !['QUEUED', 'LISTING', 'COPYING'].includes(dlna.status)) &&
          (arcanist === null || !arcanistImportActive(arcanist))))
    );
  });

  // Folder picker
  protected readonly pickingFor = signal<number | null>(null);
  protected readonly loadDirectories: DirectoryLoader = async (path) =>
    this.reconfigure
      ? (await this.gql.query(ServerDirectoriesQuery, { path })).serverDirectories
      : this.setup.directories(path);
  protected readonly createDirectory: DirectoryCreator = async (parent, name) =>
    this.reconfigure
      ? (await this.gql.mutate(CreateServerDirectoryMutation, { input: { parent, name } }))
          .createServerDirectory
      : this.setup.createDirectory(parent, name);

  async ngOnInit(): Promise<void> {
    if (this.reconfigure) {
      // The answers as they are now.
      const current = (await this.gql.query(ServerConfigurationQuery)).serverConfiguration;
      this.ratingMode = current.ratingMode;
      this.panelMode.set(current.panelMode);
      this.requireSecondFactor = current.requireSecondFactor;
      this.shareStatistics = current.shareAnonymousStatistics ? 'yes' : 'no';
      this.ffmpegPath = current.ffmpegPath ?? '';
      const { __typename, ...online } = current.onlineServices as typeof current.onlineServices & {
        __typename?: string;
      };
      void __typename;
      Object.assign(this.onlineServices, online);
      this.noTelemetry = current.privacy.noTelemetry;
      this.externalServices = current.privacy.externalServices;
      await this.edition.refresh();
      this.openSourceOnly = this.edition.openSourceOnly();
      const extras = await this.gql.query(SetupExtrasQuery);
      this.existingUsers.set(extras.users);
      const p2p = extras.p2pStatus;
      this.extras.p2pEnabled = p2p.enabled;
      this.extras.p2pName = p2p.customName ?? '';
      this.extras.p2pRelay = p2p.relay;
      this.extras.p2pRelayUrl = p2p.relayUrl ?? '';
      this.extras.p2pLimits = {
        bandwidthKbps: p2p.bandwidthKbps ?? null,
        maxStreams: p2p.maxStreams ?? null,
      };
      this.extras.p2pInitial = this.extras.p2pKey();
      for (const id of WIZARD_EXTENSIONS)
        this.extras.extensions[id] = extras.extensions.some((e) => e.id === id && e.enabled);
      this.extras.extensionsInitial = { ...this.extras.extensions };
      const existing = (await this.gql.query(LibrariesQuery)).libraries.filter((l) => !l.personal);
      this.existingSources.set(
        existing.flatMap((l) =>
          (l.sources ?? []).map((s) => ({
            id: s.id,
            label: `${l.name} — ${s.location}`,
            local: s.kind === 'LOCAL',
          })),
        ),
      );
      this.existingLibraries.set(
        existing.map((l) => ({
          name: l.name,
          visibleToAll: l.visibleToAll,
          locations: (l.sources ?? []).map((s) => s.location),
        })),
      );
      this.arcanistTargets.set(arcanistTargets(existing));
      // Only new libraries are added here: none to start with when there are some.
      if (existing.length > 0) this.libraries.set([]);
      this.status.set({ requiresCode: false } as SetupStatus);
      this.extras.describeUsers(this.easy());
      this.step.set('welcome');
      return;
    }
    const status = await this.setup.loadStatus();
    if (status.completed && status.migrating) {
      // Set up, with the migration still running: its progress, until it ends.
      if (!this.auth.isAuthenticated() && !(await this.auth.refresh())) {
        await this.router.navigate(['/login'], { queryParams: { returnUrl: '/setup' } });
        return;
      }
      this.status.set(status);
      this.importing = true;
      this.step.set('progress');
      await this.followProgress();
      return;
    }
    this.status.set(status);
    this.requireSecondFactor = false;
    this.step.set(status.requiresCode ? 'code' : 'welcome');
    await this.restoreDraft();
    await this.loadTermsIfShown(this.step());
  }

  /** Keeps the answers in this tab (never the passwords): a reload goes on where it was. */
  @HostListener('window:pagehide')
  protected persist(): void {
    if (this.reconfigure || this.step() === 'progress' || this.restoring() || !this.status())
      return;
    const mstreamFromFolder =
      this.mstream.analyzed?.folder != null && !this.mstream.analyzed.server;
    const draft = {
      step: this.step(),
      panelMode: this.panelMode(),
      downloadFfmpegOnFinish: this.downloadFfmpegOnFinish,
      code: this.code,
      termsAccepted: this.termsAccepted,
      provider: this.provider,
      userName: this.userName,
      displayName: this.displayName,
      libraries: this.libraries(),
      migrateFrom: this.migrateFrom,
      dlnaChoice: this.dlnaChoice(),
      mstream: {
        kind: this.mstream.kind,
        folder: this.mstream.folder,
        url: this.mstream.url,
        adminUser: this.mstream.adminUser,
        importUsers: this.mstream.importUsers,
        // From a server, its password is not kept: it is read again.
        analysis: mstreamFromFolder ? this.mstream.analysis() : null,
        choices: mstreamFromFolder ? this.mstream.choices() : [],
        analyzed: mstreamFromFolder ? this.mstream.analyzed : null,
      },
      arcanist: this.arcanist.save(),
      ffmpegPath: this.ffmpegPath,
      ratingMode: this.ratingMode,
      onlineServices: { ...this.onlineServices },
      noTelemetry: this.noTelemetry,
      externalServices: this.externalServices,
      openSourceOnly: this.openSourceOnly,
      requireSecondFactor: this.requireSecondFactor,
      shareStatistics: this.shareStatistics,
      extras: {
        users: this.extras.users().map((u) => ({ ...u, password: '' })),
        p2pEnabled: this.extras.p2pEnabled,
        p2pName: this.extras.p2pName,
        p2pRelay: this.extras.p2pRelay,
        p2pRelayUrl: this.extras.p2pRelayUrl,
        extensions: { ...this.extras.extensions },
        extensionUrls: this.extras.extensionUrls(),
        playerUrl: this.extras.playerUrl,
        playerDefault: this.extras.playerDefault,
      },
    };
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Without storage (a private window), a reload starts over.
    }
  }

  private forgetDraft(): void {
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // Nothing kept.
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private readDraft(): any {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  /** The answers kept before a reload, and the step it was on. */
  private async restoreDraft(): Promise<void> {
    const draft = this.readDraft();
    if (!draft) return;
    if (this.status()?.requiresCode) {
      if (!draft.code) return;
      try {
        if (!(await this.setup.verifyCode(draft.code))) return;
      } catch {
        return;
      }
      this.code = draft.code;
    }
    this.panelMode.set(draft.panelMode ?? 'EASY');
    this.downloadFfmpegOnFinish = draft.downloadFfmpegOnFinish ?? true;
    this.termsAccepted = draft.termsAccepted ?? false;
    if (this.termsAccepted) await this.loadTerms();
    this.provider = draft.provider ?? this.provider;
    this.userName = draft.userName ?? '';
    this.displayName = draft.displayName ?? '';
    if (Array.isArray(draft.libraries) && draft.libraries.length > 0)
      this.libraries.set(draft.libraries);
    this.migrateFrom = draft.migrateFrom ?? 'none';
    this.dlnaChoice.set(draft.dlnaChoice ?? null);
    if (draft.mstream) {
      Object.assign(this.mstream, {
        kind: draft.mstream.kind ?? 'folder',
        folder: draft.mstream.folder ?? '',
        url: draft.mstream.url ?? '',
        adminUser: draft.mstream.adminUser ?? '',
        importUsers: draft.mstream.importUsers ?? true,
        analyzed: draft.mstream.analyzed ?? null,
      });
      this.mstream.analysis.set(draft.mstream.analysis ?? null);
      this.mstream.choices.set(draft.mstream.choices ?? []);
    }
    this.arcanist.restore(draft.arcanist);
    this.ffmpegPath = draft.ffmpegPath ?? '';
    this.ratingMode = draft.ratingMode ?? this.ratingMode;
    Object.assign(this.onlineServices, draft.onlineServices ?? {});
    this.noTelemetry = draft.noTelemetry ?? false;
    this.externalServices = draft.externalServices ?? 'ALL';
    this.openSourceOnly = draft.openSourceOnly ?? false;
    this.requireSecondFactor = draft.requireSecondFactor ?? !this.easy();
    this.shareStatistics = draft.shareStatistics ?? 'yes';
    const extras = draft.extras ?? {};
    this.extras.users.set(extras.users ?? []);
    Object.assign(this.extras, {
      p2pEnabled: extras.p2pEnabled ?? false,
      p2pName: extras.p2pName ?? '',
      p2pRelay: extras.p2pRelay ?? 'N0',
      p2pRelayUrl: extras.p2pRelayUrl ?? '',
      playerUrl: extras.playerUrl ?? '',
      playerDefault: extras.playerDefault ?? true,
    });
    Object.assign(this.extras.extensions, extras.extensions ?? {});
    this.extras.extensionUrls.set(extras.extensionUrls ?? []);
    if (this.steps().includes(draft.step)) this.step.set(draft.step);
    if (this.step() === 'media' || (this.easy() && this.step() === 'review'))
      await this.detectFfmpeg();
  }

  /**
   * Goes to any step from the selector at the bottom: back at once, forward through the steps in between, stopping
   * at the first one that needs something.
   */
  protected async jump(target: Step): Promise<void> {
    const to = this.steps().indexOf(target);
    if (to < 0 || to === this.stepIndex()) return;
    this.error.set(null);
    if (to > this.stepIndex()) {
      for (let i = this.stepIndex(); i < to; i++) {
        const step = this.steps()[i];
        if (!(await this.validate(step))) {
          this.step.set(step);
          this.persist();
          return;
        }
      }
    }
    await this.arrive(target);
  }

  /** Shows a step, and what it needs when it opens. */
  private async arrive(step: Step): Promise<void> {
    this.step.set(step);
    await this.loadTermsIfShown(step);
    if ((step === 'media' || (this.easy() && step === 'review')) && !this.ffmpegDetected())
      await this.detectFfmpeg();
    if (step === this.shownStep('import') && this.arcanistOnImport) {
      this.arcanistOnImport = false;
      if (this.migrateFrom !== 'arcanist') this.importDialog.set('arcanist');
    }
    this.persist();
  }

  protected setLanguage(language: string): void {
    this.i18n.setLanguage(language as Language);
    void this.loadTermsIfShown(this.step());
  }

  protected back(): void {
    this.error.set(null);
    void this.arrive(this.steps()[Math.max(0, this.stepIndex() - 1)]);
  }

  protected async next(): Promise<void> {
    this.error.set(null);
    if (!(await this.validate(this.step()))) return;
    await this.arrive(this.steps()[this.stepIndex() + 1]);
  }

  private async detectFfmpeg(): Promise<void> {
    if (this.reconfigure) {
      try {
        const ffmpeg = (await this.gql.query(FfmpegQuery)).ffmpeg;
        this.ffmpegDetected.set({
          available: ffmpeg.available,
          path: ffmpeg.path ?? null,
          version: ffmpeg.version ?? null,
          source: ffmpeg.source ?? null,
        } as SetupFfmpegCheck);
        this.ffmpegDownload.set(this.fromStatus(ffmpeg));
      } catch {
        this.ffmpegDetected.set({ available: false, path: null, version: null, source: null });
      }
      return;
    }
    try {
      this.ffmpegDetected.set(await this.setup.checkFfmpeg(null));
      this.ffmpegDownload.set(await this.setup.ffmpegDownload());
    } catch {
      this.ffmpegDetected.set({ available: false, path: null, version: null, source: null });
    }
  }

  /** Downloads ffmpeg into the server's data folder and follows the download until it ends. */
  protected async downloadFfmpeg(): Promise<void> {
    this.error.set(null);
    try {
      this.ffmpegDownload.set(
        this.reconfigure
          ? this.fromStatus((await this.gql.mutate(InstallFfmpegMutation, {})).installFfmpeg)
          : await this.setup.installFfmpeg(),
      );
      while (this.ffmpegDownloading()) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        this.ffmpegDownload.set(
          this.reconfigure
            ? this.fromStatus((await this.gql.query(FfmpegQuery)).ffmpeg)
            : await this.setup.ffmpegDownload(),
        );
      }
      const progress = this.ffmpegDownload()?.progress;
      if (progress?.state === 'FAILED') {
        this.error.set(this.i18n.error(progress.error ?? 'ffmpeg_download_failed'));
        return;
      }
      // Found from now on in the data folder, as any other ffmpeg would be.
      this.ffmpegPath = '';
      this.ffmpegCheck.set(null);
      this.ffmpegDetected.set(null);
      await this.detectFfmpeg();
    } catch (error) {
      this.error.set(this.i18n.error(ApiError.from(error).code));
    }
  }

  private fromStatus(ffmpeg: {
    canDownload: boolean;
    download: { state: string; bytesReceived: number; totalBytes?: number | null };
  }): SetupFfmpegDownload {
    return {
      canDownload: ffmpeg.canDownload,
      progress: {
        state: ffmpeg.download.state as SetupFfmpegDownload['progress']['state'],
        bytesReceived: ffmpeg.download.bytesReceived,
        totalBytes: ffmpeg.download.totalBytes ?? null,
        version: null,
        error: null,
      },
    };
  }

  protected async checkFfmpeg(): Promise<boolean> {
    const path = this.ffmpegPath.trim();
    // Reconfiguring, the server checks it when the answers are saved.
    if (!path || this.reconfigure) {
      this.ffmpegCheck.set(null);
      return true;
    }
    this.busy.set(true);
    try {
      const check = await this.setup.checkFfmpeg(path);
      this.ffmpegCheck.set(check);
      return check.available;
    } catch (error) {
      this.error.set(this.i18n.error(ApiError.from(error).code));
      return false;
    } finally {
      this.busy.set(false);
    }
  }

  protected goTo(step: Step): void {
    this.error.set(null);
    void this.arrive(this.shownStep(step));
  }

  protected async testDatabase(): Promise<void> {
    this.busy.set(true);
    this.databaseTest.set(null);
    try {
      this.databaseTest.set(
        await this.setup.testDatabase(this.provider, this.connectionString || null),
      );
    } catch (error) {
      this.databaseTest.set({ success: false, error: this.i18n.error(ApiError.from(error).code) });
    } finally {
      this.busy.set(false);
    }
  }

  protected addLibrary(): void {
    this.libraries.update((libraries) => [
      ...libraries,
      { name: '', folders: [], visibleToAll: true },
    ]);
  }

  protected removeLibrary(index: number): void {
    this.libraries.update((libraries) => libraries.filter((_, i) => i !== index));
  }

  protected addFolder(path: string): void {
    const index = this.pickingFor();
    this.pickingFor.set(null);
    if (index === null) return;

    this.libraries.update((libraries) =>
      libraries.map((library, i) => {
        if (i !== index) return library;
        // A library has one folder: choosing another replaces it. The library is named after its folder unless the
        // user already named it.
        const name = library.name || path.split(/[\\/]/).filter(Boolean).pop() || '';
        return { ...library, name, folders: [path] };
      }),
    );
  }

  protected removeFolder(index: number, folder: string): void {
    this.libraries.update((libraries) =>
      libraries.map((library, i) =>
        i === index
          ? { ...library, folders: library.folders.filter((f) => f !== folder) }
          : library,
      ),
    );
  }

  protected updateLibrary(index: number, change: Partial<DraftLibrary>): void {
    this.libraries.update((libraries) =>
      libraries.map((library, i) => (i === index ? { ...library, ...change } : library)),
    );
  }

  protected fieldError(prefix: string): string | null {
    const code = Object.entries(this.fieldErrors()).find(([field]) =>
      field.startsWith(prefix),
    )?.[1]?.[0];
    return code ? this.i18n.error(code) : null;
  }

  /** The mStream libraries that come along, each with the folder of a new library it goes to. */
  protected mstreamLibraries(): { vpath: string; folder: string; copyFiles: boolean }[] {
    if (this.migrateFrom !== 'mstream') return [];
    const folders = this.libraries().flatMap((library) => library.folders);
    return this.mstream
      .choices()
      .filter((c) => c.target === NewLibrary && folders.includes(c.path.trim()))
      .map((c) => ({ vpath: c.vpath, folder: c.path.trim(), copyFiles: this.mstream.copies(c) }));
  }

  /** The new libraries the chosen import needs, one per folder. */
  private importLibraries(): {
    key: string;
    name: string;
    folder: string;
    visibleToAll: boolean;
    label: string;
  }[] {
    switch (this.migrateFrom) {
      case 'mstream':
        return this.mstream
          .choices()
          .filter((c) => c.target === NewLibrary && c.path.trim())
          .map((c) => ({
            key: 'mstream:' + c.vpath,
            name: c.name.trim(),
            folder: c.path.trim(),
            // With their users, each sees the libraries they had in mStream.
            visibleToAll: !this.mstream.importUsers,
            label: this.i18n.t('setup.libraries.fromMstream', { vpath: c.vpath }),
          }));
      case 'dlna': {
        const choice = this.dlnaChoice();
        return choice?.newLibraryPath
          ? [
              {
                key: 'dlna',
                name: choice.newLibraryName ?? choice.serverName,
                folder: choice.newLibraryPath,
                visibleToAll: true,
                label: this.i18n.t('setup.libraries.fromDlna', { server: choice.serverName }),
              },
            ]
          : [];
      }
      case 'arcanist': {
        const server = this.arcanist.analysis()?.serverName || 'Arcanist';
        const byFolder = new Map<
          string,
          { key: string; name: string; folder: string; visibleToAll: boolean; sources: string[] }
        >();
        for (const library of this.arcanist
          .libraries()
          .filter((l) => l.include && l.newPath.trim())) {
          const folder = library.newPath.trim();
          const same = byFolder.get(folder);
          if (same) {
            same.visibleToAll &&= library.visibleToAll;
            same.sources.push(library.sourceName);
          } else
            byFolder.set(folder, {
              key: 'arcanist:' + folder,
              name: library.newName.trim() || library.sourceName,
              folder,
              visibleToAll: library.visibleToAll,
              sources: [library.sourceName],
            });
        }
        // Several libraries of the other server may go into one folder: the label names them all.
        return [...byFolder.values()].map(({ sources, ...l }) => ({
          ...l,
          label: this.i18n.t('setup.libraries.fromArcanist', {
            library: sources.map((s) => `«${s}»`).join(', '),
            server,
          }),
        }));
      }
      default:
        return [];
    }
  }

  /**
   * Turns the libraries the import needs into libraries of the next step: they keep what the user changed there,
   * those no longer needed go, and a folder already in a library is not added again.
   */
  private mergeImportLibraries(): void {
    const chosen = this.importLibraries();
    this.libraries.update((libraries) => {
      const kept = libraries
        .filter((l) => !l.origin || chosen.some((c) => c.key === l.origin!.key))
        .map((l) => {
          const choice = l.origin && chosen.find((c) => c.key === l.origin!.key);
          if (!choice) return l;
          // The label always follows the import (its server's name may arrive later, the language may change).
          const origin = { key: choice.key, folder: choice.folder, label: choice.label };
          return choice.folder === l.origin!.folder
            ? { ...l, origin }
            : { ...l, folders: [choice.folder], origin };
        });
      const added = chosen
        .filter((c) => !kept.some((l) => l.origin?.key === c.key || l.folders.includes(c.folder)))
        .map((c) => ({
          name: c.name,
          folders: [c.folder],
          visibleToAll: c.visibleToAll,
          origin: { key: c.key, folder: c.folder, label: c.label },
        }));
      const result = [
        ...kept.filter((l) => l.origin || l.name.trim() || l.folders.length > 0),
        ...added,
      ];
      return result.length > 0 ? result : [{ name: '', folders: [], visibleToAll: true }];
    });
  }

  /** The easy wizard says on its last step that ffmpeg will be downloaded, and it can be turned down there. */
  protected needsFfmpeg(): boolean {
    return (
      !this.ffmpegPath.trim() &&
      this.ffmpegDetected()?.available === false &&
      this.ffmpegDownload()?.canDownload === true
    );
  }

  /** Starts that download, which goes on by itself; without it the server works, only converting less. */
  private async startFfmpegDownload(): Promise<void> {
    if (!this.easy() || !this.downloadFfmpegOnFinish || !this.needsFfmpeg()) return;
    try {
      if (this.reconfigure) await this.gql.mutate(InstallFfmpegMutation, {});
      else await this.setup.installFfmpeg();
    } catch (error) {
      toast.error(this.i18n.error(ApiError.from(error).code));
    }
  }

  /** The libraries the easy wizard's last step lists. */
  protected librarySummary(): string {
    return [
      ...this.existingLibraries().map((l) => l.name),
      ...this.libraries()
        .filter((l) => l.folders.length > 0)
        .map((l) => l.name.trim()),
    ].join(', ');
  }

  /** Saves the answers again, adds the new libraries and goes back to the panel. */
  private async finishReconfigure(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    this.fieldErrors.set({});
    try {
      await this.gql.mutate(ReconfigureServerMutation, {
        input: {
          defaultLanguage: this.i18n.language(),
          ratingMode: this.ratingMode,
          onlineServices: { ...this.onlineServices },
          shareAnonymousStatistics: this.shareStatistics === 'yes',
          ffmpegPath: this.ffmpegPath.trim() || null,
          privacy: { noTelemetry: this.noTelemetry, externalServices: this.externalServices },
          requireSecondFactor: this.requireSecondFactor,
          panelMode: this.panelMode(),
        },
      });
      this.panel.set(this.panelMode());
      await this.startFfmpegDownload();
      if (this.openSourceOnly !== this.edition.openSourceOnly())
        await this.gql.mutate(SetOpenSourceModeMutation, {
          input: { enabled: this.openSourceOnly },
        });
      for (const library of this.libraries().filter((l) => l.folders.length > 0)) {
        await this.gql.mutate(CreateLibraryMutation, {
          input: {
            name: library.name.trim(),
            visibleToAll: library.visibleToAll,
            scanIntervalMinutes: null,
            watchForChanges: false,
            sources: library.folders.map((location) => ({ location })),
          },
        });
      }
      await this.applyExtras();
      const imported = (await this.startMstream()) || (await this.startArcanist());
      await this.startDlna();
      toast.success(this.i18n.t('setup.reconfigured'));
      // Imports go on by themselves: their progress is in Import.
      if (imported || this.dlnaStarted()) {
        toast.info(this.i18n.t('setup.importContinues'));
        await this.router.navigateByUrl('/import?tab=migrate');
      } else await this.router.navigateByUrl('/settings');
    } catch (error) {
      const apiError = ApiError.from(error);
      this.fieldErrors.set(apiError.fields);
      this.error.set(this.i18n.error(apiError.code));
      if (Object.keys(apiError.fields).some((field) => field === 'path'))
        this.step.set(this.shownStep('media'));
    } finally {
      this.busy.set(false);
    }
  }

  protected async finish(): Promise<void> {
    if (this.reconfigure) return this.finishReconfigure();
    // Passwords are never kept across a reload: those missing are asked again.
    const missing = this.missingAfterReload();
    if (missing) {
      this.error.set(this.i18n.t(missing.message));
      this.step.set(this.shownStep(missing.step));
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    this.fieldErrors.set({});
    try {
      await this.startFfmpegDownload();
      await this.setup.complete({
        panelMode: this.panelMode(),
        database: this.status()?.database.lockedByEnvironment
          ? null
          : {
              provider: this.provider,
              connectionString: this.provider === 'POSTGRES' ? this.connectionString : null,
            },
        admin: {
          userName: this.userName.trim(),
          password: this.password,
          displayName: this.displayName.trim() || null,
        },
        libraries: this.libraries()
          .filter((library) => library.folders.length > 0)
          .map((library) => ({
            name: library.name.trim(),
            folders: library.folders,
            visibleToAll: library.visibleToAll,
          })),
        shareAnonymousStatistics: this.shareStatistics === 'yes',
        language: this.i18n.language(),
        ffmpegPath: this.ffmpegPath.trim() || null,
        onlineServices: { ...this.onlineServices },
        ratingMode: this.ratingMode,
        privacy: { noTelemetry: this.noTelemetry, externalServices: this.externalServices },
        openSourceOnly: this.openSourceOnly,
        acceptedTerms: this.termsAccepted ? (this.terms()?.version ?? null) : null,
        requireSecondFactor: this.requireSecondFactor,
        mstream:
          this.migrateFrom === 'mstream' && this.mstream.analyzed
            ? {
                folder: this.mstream.analyzed.folder,
                server: this.mstream.analyzed.server,
                libraries: this.mstreamLibraries(),
                importUsers: this.mstream.importUsers,
              }
            : null,
        arcanist:
          this.migrateFrom === 'arcanist' && this.arcanist.analyzed
            ? {
                source: this.arcanist.analyzed,
                libraries: this.arcanist
                  .libraries()
                  .filter((l) => l.include && l.newPath.trim())
                  .map((l) => ({ sourceLibraryId: l.sourceLibraryId, folder: l.newPath.trim() })),
                users: this.arcanist.users(),
                ...this.arcanist.options(),
              }
            : null,
        dlna:
          this.migrateFrom === 'dlna' && this.dlnaChoice()?.newLibraryPath
            ? {
                location: this.dlnaChoice()!.location,
                folders: this.dlnaChoice()!.folders,
                folder: this.dlnaChoice()!.newLibraryPath!,
              }
            : null,
      });

      this.forgetDraft();
      await this.setup.loadStatus();
      const challenge = await this.auth.login(this.userName.trim(), this.password);
      if (challenge) {
        // The administrator chose it for everyone: theirs comes first.
        this.secondFactorPairing.set(this.auth.pairingAtLogin(challenge.challenge));
        this.step.set('secondFactor');
        return;
      }
      await this.afterSignIn();
    } catch (error) {
      const apiError = ApiError.from(error);
      this.fieldErrors.set(apiError.fields);
      this.error.set(this.i18n.error(apiError.code));
      // Show the first step with a problem.
      const prefixes: Partial<Record<Step, string[]>> = {
        terms: ['acceptedTerms'],
        database: ['database'],
        admin: ['admin'],
        import: ['mstream', 'arcanist', 'dlna'],
        libraries: ['libraries'],
        media: ['ffmpegPath'],
      };
      const step = (Object.keys(prefixes) as Step[]).find((s) =>
        Object.keys(apiError.fields).some((field) =>
          prefixes[s]!.some((prefix) => field.startsWith(prefix)),
        ),
      );
      if (step) this.step.set(this.shownStep(step));
      if (['mstream', 'arcanist', 'dlna'].includes(apiError.code))
        this.step.set(this.shownStep('import'));
    } finally {
      this.busy.set(false);
    }
  }

  /** Signed in: the choices that need a session, then the progress of what started. */
  protected async afterSignIn(): Promise<void> {
    this.secondFactorPairing.set(null);
    this.panel.set(this.panelMode());
    await this.applyExtras();
    // The import runs on the server now; the wizard follows it until it ends (a reload comes back here).
    this.importing = this.migrateFrom !== 'none';
    if (!this.importing && !this.libraries().some((library) => library.folders.length > 0)) {
      await this.router.navigateByUrl('/libraries');
      return;
    }
    this.step.set('progress');
    await this.followProgress();
  }

  /** What a reload left out (passwords are never kept), and the step that asks for it again. */
  private missingAfterReload(): { step: Step; message: string } | null {
    if (!this.password) return { step: 'admin', message: 'setup.draft.passwordAgain' };
    if (
      !this.status()?.database.lockedByEnvironment &&
      this.provider === 'POSTGRES' &&
      !this.connectionString.trim()
    )
      return { step: 'database', message: 'setup.draft.connectionAgain' };
    if (this.migrateFrom === 'mstream' && !this.mstream.analyzed)
      return { step: 'import', message: 'setup.import.analyzeFirst' };
    if (this.extras.users().some((u) => !u.password))
      return { step: 'users', message: 'setup.draft.usersAgain' };
    return null;
  }

  /** Running the wizard again: starts the chosen migration from another Arcanist; it goes on in Import. */
  private async startArcanist(): Promise<boolean> {
    if (this.migrateFrom !== 'arcanist' || !this.arcanist.analyzed) return false;
    try {
      await startArcanistImport(this.gql, this.arcanist);
      return true;
    } catch (error) {
      toast.error(
        this.i18n.t('setup.extrasFailed', {
          what: this.arcanist.analysis()?.serverName ?? 'Arcanist',
          error: this.i18n.error(ApiError.from(error).code),
        }),
      );
      return false;
    }
  }

  /** Users, P2P network, extensions and player, with the administrator's session; what fails is shown, not fatal. */
  private async applyExtras(): Promise<void> {
    const libraries = (await this.gql.query(LibrariesQuery)).libraries;
    const failures = await applySetupExtras(
      this.gql,
      this.extras,
      new Map(libraries.map((l) => [l.name, l.id])),
    );
    this.extrasFailures.set(failures);
    for (const failure of failures)
      toast.error(
        this.i18n.t('setup.extrasFailed', {
          what: failure.what,
          error: this.i18n.error(failure.code),
        }),
      );
  }

  /** Starts the chosen DLNA copy; it does not hold the wizard: it goes on in Import. */
  private async startDlna(): Promise<void> {
    const choice = this.dlnaChoice();
    if (this.migrateFrom !== 'dlna' || !choice) return;
    try {
      await startDlnaImport(this.gql, choice);
      this.dlnaStarted.set(true);
    } catch (error) {
      const code = ApiError.from(error).code;
      this.extrasFailures.update((list) => [...list, { what: choice.serverName, code }]);
      toast.error(
        this.i18n.t('setup.extrasFailed', {
          what: choice.serverName,
          error: this.i18n.error(code),
        }),
      );
    }
  }

  /** Running the wizard again: starts the chosen mStream import; it goes on in Import. */
  private async startMstream(): Promise<boolean> {
    if (this.migrateFrom !== 'mstream' || !this.mstream.analyzed) return false;
    try {
      await this.gql.mutate(ImportMstreamMutation, {
        input: {
          folder: this.mstream.analyzed.folder,
          server: this.mstream.analyzed.server,
          importUsers: this.mstream.importUsers,
          libraries: this.mstream.libraryInputs(),
        },
      });
      return true;
    } catch (error) {
      toast.error(
        this.i18n.t('setup.extrasFailed', {
          what: 'mStream',
          error: this.i18n.error(ApiError.from(error).code),
        }),
      );
      return false;
    }
  }

  protected async openPanel(): Promise<void> {
    await this.router.navigateByUrl('/libraries');
  }

  protected scanPercent(job: ScanJob): number | null {
    const progress = job.progress;
    if (!progress || progress.phase !== 'READING' || progress.filesToRead === 0) return null;
    return Math.round((progress.filesRead / progress.filesToRead) * 100);
  }

  /** Follows the first scans and the import until they are over, or the user leaves. */
  private async followProgress(): Promise<void> {
    const libraries = (await this.gql.query(LibrariesQuery)).libraries;
    this.libraryNames.set(Object.fromEntries(libraries.map((l) => [l.id, l.name])));
    const refresh = async () => {
      try {
        const [scans, mstream, dlna, arcanist] = await Promise.all([
          this.gql.query(ScanJobsQuery, { limit: 50 }),
          this.importing ? this.gql.query(MstreamImportsQuery) : null,
          this.importing ? this.gql.query(DlnaImportsQuery) : null,
          this.importing ? this.gql.query(ArcanistImportsQuery) : null,
        ]);
        this.scanJobs.set(scans.scanJobs);
        this.importJob.set(mstream?.mstreamImports[0] ?? null);
        this.dlnaJob.set(dlna?.dlnaImports[0] ?? null);
        this.arcanistJob.set(arcanist?.arcanistImports[0] ?? null);
        this.progressLoaded.set(true);
      } catch {
        // Retried on the next tick.
      }
      if (this.finished()) clearInterval(timer);
    };
    const timer = setInterval(() => void refresh(), PROGRESS_MS);
    this.destroyRef.onDestroy(() => clearInterval(timer));
    await refresh();
  }

  private async validate(step: Step): Promise<boolean> {
    switch (step) {
      case 'code':
        this.busy.set(true);
        try {
          if (await this.setup.verifyCode(this.code)) return true;
          this.error.set(this.i18n.error('setup_code_invalid'));
          return false;
        } catch (error) {
          this.error.set(this.i18n.error(ApiError.from(error).code));
          return false;
        } finally {
          this.busy.set(false);
        }
      case 'welcome':
        // The easy wizard has the terms on its first step.
        return !this.easy() || this.reconfigure || (await this.validate('terms'));
      case 'terms':
        if (!this.termsAccepted || !this.terms()) {
          this.error.set(this.i18n.t('setup.terms.required'));
          return false;
        }
        return true;
      case 'database':
        if (this.status()?.database.lockedByEnvironment || this.provider === 'SQLITE') return true;
        if (!this.connectionString.trim()) {
          this.error.set(this.i18n.t('setup.database.connectionStringRequired'));
          return false;
        }
        await this.testDatabase();
        if (!this.databaseTest()?.success) {
          this.error.set(this.i18n.error('connection_failed'));
          return false;
        }
        return true;
      case 'admin':
        if (this.userName.trim().length < 3) {
          this.error.set(this.i18n.t('setup.admin.userNameTooShort'));
          return false;
        }
        if (this.password.length < 8) {
          this.error.set(this.i18n.t('setup.admin.passwordTooShort'));
          return false;
        }
        if (this.password !== this.passwordConfirmation) {
          this.error.set(this.i18n.t('setup.admin.passwordsDiffer'));
          return false;
        }
        return true;
      case 'import':
        if (this.migrateFrom === 'mstream') {
          if (!this.mstream.analysis() || !this.mstream.analyzed) {
            this.error.set(this.i18n.t('setup.import.analyzeFirst'));
            return false;
          }
          if (!this.mstream.complete()) {
            this.error.set(this.i18n.t('setup.import.incomplete'));
            return false;
          }
        }
        if (this.migrateFrom === 'arcanist' && !this.importReady('arcanist')) {
          this.error.set(this.i18n.t('setup.import.incomplete'));
          return false;
        }
        if (this.migrateFrom === 'dlna' && !this.dlnaChoice()) {
          this.error.set(this.i18n.t('setup.import.dlnaChoose'));
          return false;
        }
        // Running the wizard again, the import makes its own libraries.
        if (!this.reconfigure) this.mergeImportLibraries();
        return true;
      case 'libraries':
        // Where the easy wizard asks about another server too.
        if (this.easy() && !(await this.validate('import'))) return false;
        if (
          this.libraries().some((library) => library.folders.length > 0 && !library.name.trim())
        ) {
          this.error.set(this.i18n.t('setup.libraries.nameRequired'));
          return false;
        }
        return true;
      case 'media':
        if (!(await this.checkFfmpeg())) {
          this.error.set(this.i18n.error('not_ffmpeg'));
          return false;
        }
        return true;
      case 'users': {
        const problem = this.extras.usersProblem(
          this.reconfigure ? (this.auth.user()?.userName ?? '') : this.userName,
          [...this.existingUsers(), ...this.importedUsers()].map((u) => u.userName),
        );
        if (problem) {
          this.error.set(this.i18n.t(problem));
          return false;
        }
        return true;
      }
      case 'p2p':
        if (
          this.extras.p2pEnabled &&
          this.extras.p2pRelay === 'CUSTOM' &&
          !/^https?:\/\//.test(this.extras.p2pRelayUrl.trim())
        ) {
          this.error.set(this.i18n.t('setup.p2p.relayUrlRequired'));
          return false;
        }
        return true;
      case 'privacy':
        if (this.statisticsForced()) this.shareStatistics = 'no';
        if (this.shareStatistics === null) {
          this.error.set(this.i18n.t('setup.privacy.choose'));
          return false;
        }
        return true;
      default:
        return true;
    }
  }
}
