import {
  isChipSelectable,
  isChipDisabled,
  isChipInteractive,
} from './chip-state.js';
import { getChipAccessibleName, getChipKeymap } from './chip-a11y.js';
import { emitChipAnnouncement, formatChipVerbose } from './chip-announce.js';
import { syncChipTooltip } from './chip-tooltip.js';
import { updateChipPeers } from './chip-removal.js';
import { handleChipCode } from './chip-code.js';
import type * as Removal from './features/removal.js';
import { isChipMenuEvent } from './chip-menu.js';
import type { WarChipHost } from './chip-host.js';

/** Handle chip click. */
export function handleChipClick(host: WarChipHost, event: MouseEvent): void {
  if (isChipMenuEvent(host, event)) return;
  if (isChipDisabled(host)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  if (host.isReadonly) {
    // Read-only chips stay focusable and readable but never act.
    event.preventDefault();
    return;
  }
  if (!isChipInteractive(host)) return;
  const value = host.resolvedValue;
  if (
    !host.emit(
      'click',
      { variant: host.variant, value, data: host.data },
      { cancelable: true },
    )
  ) {
    event.preventDefault();
    return;
  }
  emitChipInteraction(host, 'click');
  if (isChipSelectable(host)) {
    const next = !host.selected;
    if (!next && host.required && host.variant === 'choice') return;
    if (
      !host.emit(
        'change',
        { selected: next, value, data: host.data },
        { cancelable: true },
      )
    )
      return;
    host.selected = next;
    emitChipInteraction(host, next ? 'select' : 'deselect');
    if (next && host.variant === 'choice') updateChipPeers(host);
    emitChipAnnouncement(
      host,
      formatChipVerbose(
        host,
        `${getChipAccessibleName(host)} ${next ? 'selected' : 'not selected'}`,
      ),
    );
  }
  if (host.variant === 'suggestion')
    host.emit('suggest', { value, data: host.data });
}

/** Reports a content-free interaction to the host; a throwing host listener never breaks the chip. */
export function emitChipInteraction(host: WarChipHost, action: string): void {
  try {
    host.emit('interaction', {
      component: 'war-chip',
      action,
      variant: host.variant,
    });
  } catch {
    /* host listener failed; the chip keeps working */
  }
}

/** Handle the undo shortcut while a removal is pending. */
function handleChipUndoKeydown(host: WarChipHost, event: KeyboardEvent): void {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z')
    return;
  event.preventDefault();
  handleChipCode<typeof Removal>(host, 'removal', (code) =>
    code.applyChipUndo(host),
  );
}

/** Handle chip keydown. */
export function handleChipKeydown(
  host: WarChipHost,
  event: KeyboardEvent,
): void {
  if (host.pendingRemoval) {
    handleChipUndoKeydown(host, event);
    return;
  }
  if (isChipMenuEvent(host, event)) return;
  // Browser and OS shortcuts, IME composition and handled events are left alone.
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return;
  const binding = getChipKeymap(host).find(
    (item) => item.action !== 'focus' && item.keys.includes(event.key),
  );
  if (!binding) return;
  const detail = {
    key: event.key,
    action: binding.action,
    variant: host.variant,
  };
  if (binding.action === 'dismiss') {
    if (!host.tooltipOpen) return;
    host.tooltipDismissed = true;
    host.touchTooltipOpen = false;
    syncChipTooltip(host);
    event.stopPropagation();
    host.emit('key', detail);
  } else if (binding.action === 'activate') {
    // The native button or link performs the action; only report it.
    const target = event.target as HTMLElement | null;
    if (!event.repeat && target?.getAttribute('part') === 'control')
      host.emit('key', detail);
  } else {
    event.preventDefault();
    if (event.repeat) return; // A held key removes one chip, not all.
    host.emit('key', detail);
    handleChipCode<typeof Removal>(host, 'removal', (code) =>
      code.applyChipRemoval(host),
    );
  }
}

/** Handle chip pin. */
export function handleChipPin(host: WarChipHost, event: MouseEvent): void {
  event.stopPropagation();
  if (isChipDisabled(host) || host.isReadonly) return;
  const next = !host.pinned;
  const proceed = host.emit(
    'pin',
    {
      value: host.resolvedValue,
      label: host.label,
      data: host.data,
      pinned: next,
    },
    { cancelable: true },
  );
  if (!proceed) return;
  host.pinned = next;
  emitChipInteraction(host, next ? 'pin' : 'unpin');
}
