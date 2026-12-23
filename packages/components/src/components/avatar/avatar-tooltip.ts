import type { AvatarHost } from './avatar-host.js';
import { syncStates } from './avatar-appearance.js';

/** Computes tipText for WarAvatar. */
export function getTipText(host: AvatarHost): string {
  const base = host.tooltipText?.trim() || (host.tooltip ? host.cleanName : '');
  const lastSeen = host.formatLastSeen();
  return [base, lastSeen && host.i18n.message('avatarLastSeen', { time: lastSeen })].filter(Boolean).join(' · ');
}

/** Executes closeTip for WarAvatar. */
export function closeTip(host: AvatarHost): void {
  clearTimeout(host.tipTimer);
  host.tipTimer = undefined;
  if (host.isTipOpen) host.isTipOpen = false;
}

/** Executes openTip for WarAvatar. */
export function openTip(host: AvatarHost, immediate: boolean): void {
  if (!host.tipText) return;
  clearTimeout(host.tipTimer);
  const delay = immediate ? 0 : host.tooltipDelay;
  if (delay === 0) {
    host.isTipOpen = true;
    return;
  }
  host.tipTimer = setTimeout(() => {
    host.isTipOpen = true;
  }, delay);
}

/** Handles handlePointerEnter callback for WarAvatar. */
export function handlePointerEnter(host: AvatarHost, event: Event): void {
  if ((event as PointerEvent).pointerType === 'touch') return;
  host.isHovered = true;
  syncStates(host);
  openTip(host, false);
}

/** Handles handleFocusIn callback for WarAvatar. */
export function handleFocusIn(host: AvatarHost): void {
  host.isFocused = true;
  syncStates(host);
  if (host.showOnFocus) openTip(host, false);
}

/** Handles handlePointerLeave callback for WarAvatar. */
export function handlePointerLeave(host: AvatarHost): void {
  host.isHovered = false;
  syncStates(host);
  if (!host.isFocused) closeTip(host);
}

/** Handles handleFocusOut callback for WarAvatar. */
export function handleFocusOut(host: AvatarHost): void {
  host.isFocused = false;
  syncStates(host);
  if (!host.isHovered) closeTip(host);
}
