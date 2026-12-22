import { getChipSafeUrl as safeUrl } from '../chip/chip-url.js';
import { resolveKind } from './avatar-helpers.js';
import type { AvatarHost } from './avatar-host.js';
import type { WarAvatarClickDetail, WarAvatarSelectDetail } from './avatar-types.js';
import { closeTip } from './avatar-tooltip.js';

/** Computes safeHref for WarAvatar. */
export function getSafeHref(host: AvatarHost): string | undefined {
  // The server has no document: the URL then resolves against localhost.
  return safeUrl(host.href, host.ownerDocument ?? ({ baseURI: '' } as Document));
}

/** Executes copyIdentity for WarAvatar. */
export async function handleCopyIdentity(host: AvatarHost): Promise<boolean> {
  const value = (host.copyValue ?? host.resolvedValue).trim();
  let hasCopied = false;
  try {
    const clipboard = host.ownerDocument.defaultView?.navigator.clipboard;
    if (!value || !clipboard?.writeText) throw new Error('Clipboard unavailable');
    await clipboard.writeText(value);
    hasCopied = true;
  } catch {
    hasCopied = false;
  }
  host.emit('copy', { value, copied: hasCopied });
  host.announce(host.i18n.message(hasCopied ? 'avatarIdentityCopied' : 'avatarIdentityCopyFailed'));
  return hasCopied;
}

/** Handles handleCopyButtonClick callback for WarAvatar. */
export function handleCopyButtonClick(host: AvatarHost, event: Event): void {
  event.stopPropagation();
  void host.copyIdentity();
}

/** Handles handleSlot callback for WarAvatar. */
export function handleSlot(host: AvatarHost, event: Event): void {
  const slot = event.target as HTMLSlotElement;
  const has = slot.assignedNodes({ flatten: true }).length > 0;
  if (slot.name === 'mark') host.isSlottedMark = has;
  else if (slot.name === 'overlay') host.isSlottedOverlay = has;
  else if (slot.name === 'tooltip') host.isSlottedTooltip = has;
  else if (slot.name === 'empty') host.isSlottedEmpty = has;
}

/** Handles handleKeydown callback for WarAvatar. */
export function handleKeydown(host: AvatarHost, event: KeyboardEvent): void {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    if (!host.isTipOpen) return;
    closeTip(host);
    host.emit('key', { key: 'Escape', action: 'dismiss' });
    event.stopPropagation();
    return;
  }
  if (host.interaction === 'static' || host.disabled) return;
  if (event.key === 'Enter' || event.key === ' ') {
    // Held keys must not repeat the action.
    if (event.repeat) {
      event.preventDefault();
      return;
    }
    host.emit('key', {
      key: event.key === ' ' ? 'Space' : 'Enter',
      action: 'activate',
    });
  }
}

/** Handles handleClick callback for WarAvatar. */
export function handleClick(host: AvatarHost, event: MouseEvent): void {
  if (host.handledClicks.has(event)) return;
  host.handledClicks.add(event);
  if (host.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (host.interaction !== 'static') {
    // A keyboard-triggered click has no pointer position (`detail` is 0).
    const source = event.detail === 0 ? 'keyboard' : 'pointer';
    if (!host.emit('activate', { source }, { cancelable: true })) {
      event.preventDefault();
      return;
    }
  }
  const href = host.interaction === 'link' ? host.safeHref : undefined;
  const proceed = host.emit<WarAvatarClickDetail>(
    'click',
    {
      value: host.resolvedValue,
      name: host.baseName,
      kind: resolveKind(host.kind),
      href,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      shiftKey: event.shiftKey,
      altKey: event.altKey,
    },
    { cancelable: true },
  );
  if (!proceed) {
    event.preventDefault();
    return;
  }
  if (host.selectable) {
    const selected = !host.selected;
    const allowed = host.emit<WarAvatarSelectDetail>(
      'select',
      { value: host.resolvedValue, name: host.cleanName, selected },
      { cancelable: true },
    );
    if (allowed) host.selected = selected;
  }
  if (host.interaction !== 'static' && host.announceLevel === 'verbose')
    host.live.announce(host.formatMessage('avatarActivated', { name: host.accessibleName || host.formatMessage('avatarFallbackName') }));
}
