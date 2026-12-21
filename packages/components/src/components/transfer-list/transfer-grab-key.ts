import { type TransferEntry } from './transfer-model.js';
import { getBuckets } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { isRtlList } from './transfer-view.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getSideTitle } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { canReorder, isEntryDraggable, emitAnnouncement } from './transfer-dnd-rules.js';
import { applyReorder } from './transfer-reorder.js';
import type { WarTransferListHost } from './transfer-host.js';

type GrabState = NonNullable<WarTransferListHost['grab']>;

/** Sets the roving focus to one item after a grab step. */
function setGrabFocus(host: WarTransferListHost, side: string, canon: unknown): void {
  host.pendingFocus = { side, canon };
  host.focusInternal.set(side, canon);
}

/** Ends the grab and renders again. */
function closeGrab(host: WarTransferListHost): void {
  host.grab = undefined;
  host.requestUpdate();
}

/** Picks the item up when the grab key is pressed; true when handled. */
function openGrab(host: WarTransferListHost, e: KeyboardEvent, side: string, index: number, entry: TransferEntry, grabKey: string): boolean {
  const pressed = `${e.altKey ? 'Alt+' : ''}${e.ctrlKey ? 'Ctrl+' : ''}${e.shiftKey ? 'Shift+' : ''}${e.key === ' ' ? 'Space' : e.key}`;
  if (pressed !== grabKey || !isEntryDraggable(host, entry)) return false;
  e.preventDefault();
  host.grab = {
    side,
    canon: entry.canon,
    key: entry.key,
    snapshot: getBuckets(host),
    start: index,
  };
  emitAnnouncement(host, 'dragStart', { label: entry.label, count: 1 });
  emitTransferEvent(host, 'dragstart', 'onDragStart', {
    list: side,
    keys: [entry.key],
    pointerType: 'keyboard',
    items: [entry.key],
    from: side,
    source: 'keyboard',
  });
  host.requestUpdate();
  return true;
}

/** Moves the grabbed item up or down inside its list. */
function applyGrabMoveWithin(host: WarTransferListHost, e: KeyboardEvent, g: GrabState, entry: TransferEntry): void {
  e.preventDefault();
  const delta = e.key === 'ArrowDown' ? 1 : -1;
  const keys = [g.key];
  const cur = getVisibleEntries(host, g.side);
  const at = cur.findIndex((x) => x.canon === g.canon);
  const target = Math.max(0, Math.min(cur.length - 1, at + delta));
  if (canReorder(host, g.side) && target !== at) {
    applyReorder(host, g.side,
      keys,
      delta > 0 ? target + 1 : target,
      'keyboard',
    );
    emitAnnouncement(host, 'dragOver', {
      title: getSideTitle(host, g.side),
      position: target + 1,
      label: entry.label,
    });
  }
  setGrabFocus(host, g.side, g.canon);
}

/** Moves the grabbed item to the neighbouring list. */
function applyGrabMoveAcross(host: WarTransferListHost, e: KeyboardEvent, g: GrabState, entry: TransferEntry): void {
  e.preventDefault();
  const forward = (e.key === 'ArrowRight') !== isRtlList(host);
  const to = forward
    ? g.side === 'source'
      ? (host.ids[0] ?? 'target')
      : undefined
    : g.side === 'source'
      ? undefined
      : 'source';
  if (to === undefined) return;
  const from = g.side;
  void applyMoveKeys(host, [g.key],
    { from, to },
    'keyboard',
    'keyboardDrag',
  ).then((r) => {
    if (r.cancelled || !r.movedKeys.length) return;
    host.grab = { ...g, side: to };
    emitAnnouncement(host, 'dragOver', {
      title: getSideTitle(host, to),
      position: getEntriesFor(host, to).length,
      label: entry.label,
    });
    setGrabFocus(host, to, g.canon);
    host.requestUpdate();
  });
}

/** Drops the grabbed item where it is. */
function applyGrabDrop(host: WarTransferListHost, e: KeyboardEvent, g: GrabState, entry: TransferEntry): void {
  e.preventDefault();
  emitAnnouncement(host, 'drop', {
    label: entry.label,
    title: getSideTitle(host, g.side),
    position:
      getVisibleEntries(host, g.side).findIndex((x) => x.canon === g.canon) + 1,
  });
  emitTransferEvent(host, 'dragend', 'onDragEnd', {
    list: g.side,
    keys: [g.key],
    items: [g.key],
    from: g.side,
    to: g.side,
    outcome: 'dropped',
    cancelled: false,
    source: 'keyboard',
  });
  closeGrab(host);
}

/** Puts the grabbed item back and cancels the grab. */
function handleGrabCancel(host: WarTransferListHost, e: KeyboardEvent, g: GrabState): void {
  e.preventDefault();
  if (host.value === undefined && !host.controlled)
    host.uncontrolled = g.snapshot;
  emitAnnouncement(host, 'cancel');
  emitTransferEvent(host, 'dragcancel', 'onDragCancel', {
    reason: 'escape',
    list: g.side,
    keys: [g.key],
  });
  setGrabFocus(host, g.side, g.canon);
  closeGrab(host);
}

/** Handles the keyboard grab keys of one item; true when the key was used. */
export function handleGrabKey(host: WarTransferListHost, e: KeyboardEvent, side: string, index: number): boolean {
  const kd = host.keyboardDrag;
  if (
    kd?.enabled === false ||
    host.dragDrop?.enabled === false ||
    host.dragDrop?.keyboardGrab === false
  )
    return false;
  const entry = getVisibleEntries(host, side)[index];
  if (!entry) return false;
  const g = host.grab;
  if (!g) return openGrab(host, e, side, index, entry, kd?.grabKey ?? 'Alt+Space');
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') applyGrabMoveWithin(host, e, g, entry);
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') applyGrabMoveAcross(host, e, g, entry);
  else if (e.key === 'Enter' || e.key === ' ') applyGrabDrop(host, e, g, entry);
  else if (e.key === 'Escape') handleGrabCancel(host, e, g);
  else return false;
  return true;
}
