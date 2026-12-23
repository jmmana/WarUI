import { applyCase } from './avatar-constants.js';
import type { WarAvatarFallbackKind } from './avatar-constants.js';
import {
  getInitials,
  getInitialsWithRules,
  parseInitials,
  resolveKind,
} from './avatar-helpers.js';
import type { AvatarHost } from './avatar-host.js';
import type { Display, Snapshot, WarAvatarInitialsCase } from './avatar-types.js';

/** Does display text. */
export function getDisplayText(host: AvatarHost, snapshot: Snapshot): string {
  return snapshot.display === 'image'
    ? host.formatMessage('avatarContentImage')
    : snapshot.display === 'initials'
      ? host.formatMessage('avatarContentInitials', { initials: snapshot.initials })
      : host.formatMessage('avatarContentPlaceholder');
}

/** Returns true when letter or digit. */
export const isLetterOrDigit = (char: string): boolean => /[\p{L}\p{N}]/u.test(char);

/** Initials as written (no casing applied): first letter of the first and last word. */
export function getWrittenInitials(name: string): string {
  const letters = name
    .trim()
    .split(/[\s\u200b]+/u)
    .map((word) => Array.from(word).find(isLetterOrDigit))
    .filter((char): char is string => char !== undefined);
  if (letters.length === 0) return '';
  return letters.length === 1
    ? (letters[0] as string)
    : `${letters[0]}${letters[letters.length - 1]}`;
}

/**
 * Up to two initials from a name (first letter of the first and last word),
 * upper-cased by default; `casing` picks `upper | lower | none`.
 */
export function getNameInitials(
  name: unknown,
  casing: WarAvatarInitialsCase = 'upper',
): string {
  if (typeof name !== 'string') return '';
  if (casing === 'none') return getWrittenInitials(name);
  return applyCase(getInitials(name), casing);
}

/** Computes resolvedValue for WarAvatar. */
export function getResolvedValue(host: AvatarHost): string {
  return host.value || host.cleanName;
}

/** Computes cleanName for WarAvatar. */
export function getCleanName(host: AvatarHost): string {
  return typeof host.name === 'string' ? host.name.trim() : '';
}

/** Computes display for WarAvatar. */
export function getDisplayKind(host: AvatarHost): Display {
  if (host.tiles.length && !host.anonymous) return 'image';
  const kind = getFallbackKind(host);
  return kind === 'initials'
    ? 'initials'
    : kind === 'icon'
      ? 'placeholder'
      : 'image';
}

/** Computes baseName for WarAvatar. */
export function getBaseName(host: AvatarHost): string {
  if (host.anonymous) {
    return host.anonymousLabel?.trim() || host.formatMessage('avatarAnonymous');
  }
  let base =
    host.accessibleLabel?.trim() ||
    host.alt?.trim() ||
    host.name?.trim() ||
    '';
  if (!base && host.tiles.length) {
    base = host.tiles
      .map((tile) => tile.name || tile.text)
      .filter(Boolean)
      .join(', ');
  }
  if (!base && host.showsSilhouette) base = host.formatMessage('avatarUnknown');
  const kind = resolveKind(host.kind);
  if (base && kind !== 'person') {
    return `${base} (${host.kindLabel?.trim() || host.formatMessage(`avatarKind_${kind}`)})`;
  }
  return base;
}

/** Executes fallbackKind for WarAvatar. */
export function getFallbackKind(host: AvatarHost): WarAvatarFallbackKind | undefined {
  if (host.anonymous) return 'icon';
  if (host.tiles.length) return undefined;
  if (host.phase === 'loading' || host.phase === 'loaded') return undefined;
  return getInitialsText(host) ? 'initials' : 'icon';
}

/** Executes initialsText for WarAvatar. */
export function getInitialsText(host: AvatarHost): string {
  const casing = host.initialsCase;
  const explicit = parseInitials(host.initials);
  if (explicit) return explicit;
  if (host.nameRules !== undefined || host.initialsLocale) {
    return applyCase(
      getInitialsWithRules(host.name, host.nameRules, host.initialsLocale),
      casing,
    );
  }
  return getNameInitials(host.name, casing);
}
