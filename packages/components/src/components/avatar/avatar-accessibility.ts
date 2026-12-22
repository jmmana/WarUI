import type { AvatarHost } from './avatar-host.js';
import type { WarAvatarKeyboardAlternative } from './avatar-types.js';
import type { WarAvatar } from './war-avatar.js';
import { createSnapshot } from './avatar-announcements.js';

/** Computes hostRoleExternal for WarAvatar. */
export function hasExternalRole(host: AvatarHost): boolean {
  const role = host.getAttribute('role');
  return role !== null && role !== 'img';
}

/** Computes accessibleName for WarAvatar. */
export function getAccessibleName(host: AvatarHost): string {
  const base = host.baseName;
  if (host.anonymous) return base;
  const parts = [base];
  if (host.status) parts.push(host.formatMessage(`avatarState_${host.status}`));
  const badge = host.badgeText;
  if (badge) parts.push(host.formatMessage('avatarNotifications', { count: badge }));
  if (host.roleMark) parts.push(host.roleMark);
  if (host.ring === 'gradient')
    parts.push(host.formatMessage(host.seen ? 'avatarStorySeen' : 'avatarStoryNew'));
  return parts.filter(Boolean).join(', ');
}

/** Computes interaction for WarAvatar. */
export function getInteractionKind(host: AvatarHost): 'button' | 'link' | 'static' {
  if (host.selectable) return 'button';
  if (host.safeHref) return 'link';
  return host.interactive ? 'button' : 'static';
}

/** Computes reducedMotion for WarAvatar. */
export function isMotionReduced(host: AvatarHost): boolean {
  if (host.motion === 'reduce') return true;
  if (host.motion === 'full') return false;
  return (
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches ?? false
  );
}

/** Computes computedName for WarAvatar. */
export function getComputedName(host: AvatarHost): string {
  return host.accessibleName;
}

/** Computes keymapHelp for WarAvatar. */
export function getKeymapHelp(host: AvatarHost): string {
  return (host.constructor as unknown as typeof WarAvatar).keymap
    .map(({ key, action }) => `${key}: ${host.formatMessage(action === 'dismiss' ? 'avatarKeyDismiss' : 'avatarKeyActivate')}`)
    .join(' ');
}

/** Computes keyboardAlternatives for WarAvatar. */
export function getKeyboardAlternatives(host: AvatarHost): readonly WarAvatarKeyboardAlternative[] {
  return (host.constructor as unknown as typeof WarAvatar).keyboardAlternatives;
}

/** Executes describe for WarAvatar. */
export function getDescription(host: AvatarHost): string {
  const snapshot = createSnapshot(host);
  const parts: string[] = [
    snapshot.display === 'image'
      ? host.formatMessage('avatarShowingImage')
      : snapshot.display === 'initials'
        ? host.formatMessage('avatarShowingInitials', { initials: snapshot.initials })
        : host.formatMessage('avatarShowingNone'),
  ];
  if (snapshot.status)
    parts.push(host.formatMessage('avatarStatusLine', { status: host.formatMessage(`avatarStatus_${snapshot.status}`) }));
  if (snapshot.selected) parts.push(host.formatMessage('avatarSelectedLine'));
  const extra = host.description?.trim();
  if (extra) parts.push(extra);
  return parts.join(' ');
}

/** Executes focus for WarAvatar. */
export function focus(host: AvatarHost, options?: FocusOptions): void {
  const base = host.renderRoot?.querySelector<HTMLElement>('[part=base]');
  if (!base) return;
  if (
    base.matches('a[href], button') ||
    (base.hasAttribute('tabindex') && base.tabIndex >= 0)
  )
    base.focus(options);
}

/** Computes focusableStatic for WarAvatar. */
export function isStaticFocusable(host: AvatarHost): boolean {
  return (
    host.interaction === 'static' &&
    !host.decorative &&
    !host.rowMode &&
    !host.hostRoleExternal &&
    host.tipText !== ''
  );
}
