import type { Permission, UserRole } from '../core/api/rest';
import { searchKey } from './format';

/** What someone is to the server, in plain words: each stands for a role and its permissions. */
export type UserKind = 'ADMIN' | 'ADULT' | 'CHILD' | 'LISTENER' | 'CUSTOM';

/** A kind that is a fixed set of permissions of a user. */
export type PresetKind = 'ADULT' | 'CHILD' | 'LISTENER';

export const PRESET_KINDS: readonly PresetKind[] = ['ADULT', 'CHILD', 'LISTENER'];

export const KIND_PERMISSIONS: Record<PresetKind, Permission[]> = {
  ADULT: ['DOWNLOAD', 'UPLOAD', 'SHARE_LINKS', 'PLAY_ON_SERVER'],
  CHILD: ['PLAY_ON_SERVER'],
  LISTENER: [],
};

/** The permissions of a kind that whoever is giving them has (nobody gives what they do not have). */
export function permissionsOf(
  kind: PresetKind,
  can: (permission: Permission) => boolean = () => true,
): Permission[] {
  return KIND_PERMISSIONS[kind].filter(can);
}

/** The kind a user is, if their permissions are exactly one's; CUSTOM otherwise. */
export function kindOf(
  role: UserRole,
  permissions: readonly Permission[],
  can: (permission: Permission) => boolean = () => true,
): UserKind {
  if (role === 'ADMIN') return 'ADMIN';
  const same = (wanted: Permission[]) =>
    wanted.length === permissions.length && wanted.every((p) => permissions.includes(p));
  return PRESET_KINDS.find((kind) => same(permissionsOf(kind, can))) ?? 'CUSTOM';
}

/** A user name made from someone's name: their first word, without accents, not one already taken. */
export function suggestUserName(name: string, taken: readonly string[] = []): string {
  const base = (searchKey(name).trim().split(/\s+/)[0] ?? '')
    .replace(/[^\p{L}\p{N}._-]/gu, '')
    .slice(0, 60);
  if (!base) return '';
  const used = new Set(taken.map((t) => t.toLowerCase()));
  const padded = base.length < 3 ? base.padEnd(3, '1') : base;
  let candidate = padded;
  for (let n = 2; used.has(candidate.toLowerCase()); n++) candidate = `${padded}${n}`;
  return candidate;
}

/** A password to hand over: three groups of letters and numbers that are not mistaken for one another. */
export function suggestPassword(): string {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
  // 256 is a multiple of the 32 characters, so each is as likely as another.
  const letters = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => alphabet[b % 32]);
  return [0, 4, 8].map((from) => letters.slice(from, from + 4).join('')).join('-');
}
