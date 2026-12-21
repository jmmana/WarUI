import { ROLE_MARKS, formatBadge } from './avatar-constants.js';
import type { AvatarHost } from './avatar-host.js';
import type { WarAvatarCorner, WarAvatarRing, WarAvatarRoleMark } from './avatar-types.js';
import { getFallbackKind } from './avatar-initials.js';

/** Computes badgeText for WarAvatar. */
export function getBadgeText(host: AvatarHost): string {
  const raw = typeof host.badge === 'string' ? Number(host.badge.trim()) : host.badge;
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    const count = Math.floor(raw);
    return count > host.badgeMax ? `${host.formatNumber(host.badgeMax)}+` : host.formatNumber(count);
  }
  return formatBadge(host.badge, host.badgeMax);
}

/** Computes ringKind for WarAvatar. */
export function getRingKind(host: AvatarHost): WarAvatarRing | undefined {
  if (host.ring) return host.ring;
  return host.bordered ? 'solid' : undefined;
}

/** Computes roleMark for WarAvatar. */
export function getRoleMark(host: AvatarHost): WarAvatarRoleMark | undefined {
  return host.mark && host.mark in ROLE_MARKS ? host.mark : undefined;
}

/** Computes roleMarkCorner for WarAvatar. */
export function getRoleMarkCorner(host: AvatarHost): WarAvatarCorner {
  return host.status && host.statusPosition === 'bottom-start'
    ? 'top-start'
    : 'bottom-start';
}

/** Computes hasOverlay for WarAvatar. */
export function hasOverlay(host: AvatarHost): boolean {
  return (
    !host.disabled &&
    ((typeof host.overlay === 'string' && host.overlay.trim() !== '') ||
      host.isSlottedOverlay)
  );
}

/** Computes showsSilhouette for WarAvatar. */
export function isSilhouetteShown(host: AvatarHost): boolean {
  return (
    host.placeholder === 'silhouette' &&
    !host.anonymous &&
    getFallbackKind(host) === 'icon'
  );
}
