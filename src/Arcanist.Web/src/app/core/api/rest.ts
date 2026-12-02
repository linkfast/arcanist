import { HttpErrorResponse } from '@angular/common/http';
import type { ServerHost } from '../server/host';

// REST types used by the panel: setup and authentication only exist in REST. Everything else goes through
// GraphQL with generated types (src/app/graphql/generated).

export type UserRole = 'USER' | 'ADMIN';
export type Permission =
  | 'MANAGE_LIBRARIES'
  | 'MANAGE_USERS'
  | 'MANAGE_SETTINGS'
  | 'RUN_SCANS'
  | 'DOWNLOAD'
  | 'VIEW_ALL_STATS'
  | 'UPLOAD'
  | 'PLAY_ON_SERVER'
  | 'VIEW_ALL_WISHES'
  | 'EDIT_METADATA'
  | 'DELETE_TRACKS'
  | 'SHARE_LINKS'
  | 'INVITE';
export type DatabaseProvider = 'SQLITE' | 'POSTGRES';

export interface UserAccount {
  id: string;
  userName: string;
  displayName: string | null;
  role: UserRole;
  permissions: Permission[];
  isDisabled: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  libraryIds: string[];
  hasSecondFactor?: boolean;
}

export interface TokenResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string | null;
  sessionExpiresAt: string;
  user: UserAccount;
  /** The new recovery codes, when pairing the first factor signed the user in. Shown only now. */
  recoveryCodes?: string[] | null;
}

export interface SetupStatus {
  completed: boolean;
  requiresCode: boolean;
  /** Set up, but the migration the wizard started is still running: the panel shows its progress. */
  migrating?: boolean;
  database: {
    configured: boolean;
    lockedByEnvironment: boolean;
    provider: DatabaseProvider | null;
    defaultSqlitePath: string;
  };
  dataDirectory: string;
  /** Where the server runs, while setup is pending. */
  host?: ServerHost | null;
}

/** How users rate tracks: one to five stars (five is a StarTrack), or the StarTrack alone (kept as five). */
export type RatingMode = 'STARS' | 'STAR';

/** Which outside services the server may use. */
export type ExternalServicesMode = 'ALL' | 'ULTIMATE_CLOUD_ONLY' | 'NONE';

export interface SetupRequest {
  /** How much the panel shows. */
  panelMode: 'EASY' | 'ADVANCED';
  database: { provider: DatabaseProvider; connectionString: string | null } | null;
  admin: { userName: string; password: string; displayName: string | null };
  libraries: { name: string; folders: string[]; visibleToAll: boolean }[];
  shareAnonymousStatistics: boolean;
  language: string;
  ffmpegPath: string | null;
  onlineServices: OnlineServicesChoice;
  ratingMode: RatingMode;
  privacy: { noTelemetry: boolean; externalServices: ExternalServicesMode };
  /** Only open source components (closed source ones neither install nor run). */
  openSourceOnly: boolean;
  /** An mStream installation to import; each vpath goes to one of the folders of `libraries`. */
  mstream: {
    folder: string | null;
    server: { url: string; userName: string; password: string } | null;
    libraries: { vpath: string; folder: string }[];
    importUsers: boolean;
  } | null;
  /** Another Arcanist to bring over; each of its libraries goes to one of the folders of `libraries`. */
  arcanist: {
    source: { url: string | null; nodeId: string | null; link: string | null; code: string | null };
    libraries: { sourceLibraryId: string; folder: string }[];
    users: string[];
    copyPasswords: boolean;
    permissions: boolean;
    userData: boolean;
    settings: boolean;
    extensions: boolean;
  } | null;
  /** The version of the terms and the disclaimer the administrator accepted. */
  acceptedTerms: string | null;
  /** Everyone signs in with a second factor; the administrator pairs theirs right after setup. */
  requireSecondFactor: boolean;
  /** Folders of a DLNA media server to copy into one of the folders of `libraries`. */
  dlna: { location: string; folders: { id: string; title: string }[]; folder: string } | null;
}

export interface OnlineServicesChoice {
  musicBrainz: boolean;
  acoustId: boolean;
  coverArtArchive: boolean;
  lyrics: boolean;
}

export interface SetupFfmpegCheck {
  available: boolean;
  path: string | null;
  version: string | null;
  source: 'CONFIGURED' | 'DOWNLOADED' | 'SYSTEM' | null;
}

export type FfmpegDownloadState = 'IDLE' | 'DOWNLOADING' | 'INSTALLING' | 'COMPLETED' | 'FAILED';

/** Whether ffmpeg can be downloaded for the server's machine, and how its download goes. */
export interface SetupFfmpegDownload {
  canDownload: boolean;
  progress: {
    state: FfmpegDownloadState;
    bytesReceived: number;
    totalBytes: number | null;
    version: string | null;
    error: string | null;
  };
}

export interface ServerDirectory {
  name: string;
  path: string;
  isHidden: boolean;
}

export interface ServerDirectoryListing {
  path: string | null;
  parent: string | null;
  directories: ServerDirectory[];
}

/** Where the setup wizard looks for a server's backup: a folder of this server or an S3 bucket. */
export interface SetupRestoreSource {
  kind: 'FOLDER' | 'S3';
  path: string | null;
  s3: {
    endpoint: string;
    region: string | null;
    bucket: string;
    prefix: string | null;
    accessKeyId: string;
    secretAccessKey: string;
    pathStyle: boolean;
  } | null;
}

/** A backup found in a restore source, with the snapshots that carry the server. */
export interface SetupStoredBackup {
  folder: string;
  id: string;
  name: string;
  scope: string;
  machine: string;
  arcanistVersion: string;
  updatedAt: string;
  snapshots: {
    name: string;
    createdAt: string;
    files: number;
    bytes: number;
    userData: boolean;
    server: boolean;
  }[];
  libraries: { folder: string; name: string; sourceId: string | null }[];
}

/** A failed API call: its error code and, for validation failures, the codes per field. */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly fields: Record<string, string[]> = {},
    readonly status = 0,
  ) {
    super(code);
  }

  /** Builds the error from REST problem details or a GraphQL error response. */
  static from(error: unknown): ApiError {
    if (error instanceof ApiError) return error;

    if (error instanceof HttpErrorResponse) {
      const body = error.error as { code?: string; errors?: Record<string, string[]> } | null;
      return new ApiError(
        body?.code ?? (error.status === 0 ? 'network' : 'unexpected'),
        body?.errors ?? {},
        error.status,
      );
    }

    // Apollo errors carry the GraphQL errors; Arcanist puts the code in extensions.
    const graphQLErrors = (
      error as { errors?: { extensions?: { code?: string; errors?: Record<string, string[]> } }[] }
    )?.errors;
    const first = graphQLErrors?.[0]?.extensions;
    if (first?.code) return new ApiError(first.code, first.errors ?? {});

    return new ApiError('unexpected');
  }

  /** Field error codes whose path starts with the given prefix, e.g. "admin." or "libraries[0]". */
  fieldsUnder(prefix: string): string[] {
    return Object.entries(this.fields)
      .filter(([field]) => field.startsWith(prefix))
      .flatMap(([, codes]) => codes);
  }
}
