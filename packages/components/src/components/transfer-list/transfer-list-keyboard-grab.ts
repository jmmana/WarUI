import { handleSay } from './transfer-list-announcements.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { getIds, handleBuckets, handleEntriesFor } from './transfer-list-model.js';
import { handleDraggable } from './transfer-list-pointer-drag.js';
import { canReorder, handleReorder } from './transfer-list-reorder.js';
import { isRtl } from './transfer-list-theme.js';
import { handleVisible } from './transfer-list-visible-entries.js';

/** Handles onHostKey callback for WarTransferList. */
export function handleHostKey(host: TransferListHost, ev: KeyboardEvent): void {
  if (!host.history || host.undoShortcut === false) return;
  if (!(ev.ctrlKey || ev.metaKey) || host.readOnly || host.disabled) return;
  const k = ev.key.toLowerCase();
  if (k === 'z' && !ev.shiftKey) {
    ev.preventDefault();
    host.undo();
  } else if ((k === 'z' && ev.shiftKey) || k === 'y') {
    ev.preventDefault();
    host.redo();
  }
}

type Grab = NonNullable<ReturnType<typeof getTransferListInternals>['grab']>;
type GrabEntry = ReturnType<typeof handleVisible>[number];

/** Keeps focus on a canon item after the grab changes the list. */
function focusGrabbed(host: TransferListHost, side: string, canon: unknown): void {
  const internals = getTransferListInternals(host);
  internals.pendingFocus = { side, canon };
  internals.focus.set(side, canon);
}

/** Starts a keyboard grab of the focused item. */
function startGrab(host: TransferListHost, e: KeyboardEvent, side: string, index: number, entry: GrabEntry): boolean {
  const kd = host.keyboardDrag;
  const pressed = `${e.altKey ? 'Alt+' : ''}${e.ctrlKey ? 'Ctrl+' : ''}${e.shiftKey ? 'Shift+' : ''}${e.key === ' ' ? 'Space' : e.key}`;
  if (pressed !== (kd?.grabKey ?? 'Alt+Space') || !handleDraggable(host, entry)) return false;
  e.preventDefault();
  getTransferListInternals(host).grab = {
    side,
    canon: entry.canon,
    key: entry.key,
    snapshot: handleBuckets(host),
    start: index,
  };
  handleSay(host, 'dragStart', { label: entry.label, count: 1 });
  handleFire(host, 'dragstart', 'onDragStart', {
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

/** Reorders the grabbed item up or down inside its list. */
function moveGrabbedInList(host: TransferListHost, g: Grab, entry: GrabEntry, delta: number): void {
  const cur = handleVisible(host, g.side);
  const at = cur.findIndex((x) => x.canon === g.canon);
  const target = Math.max(0, Math.min(cur.length - 1, at + delta));
  if (canReorder(host, g.side) && target !== at) {
    handleReorder(host, g.side, [g.key], delta > 0 ? target + 1 : target, 'keyboard');
    handleSay(host, 'dragOver', {
      title: handleTitleOf(host, g.side),
      position: target + 1,
      label: entry.label,
    });
  }
  focusGrabbed(host, g.side, g.canon);
}

/** Moves the grabbed item into the neighbor list. */
function moveGrabbedAcross(host: TransferListHost, e: KeyboardEvent, g: Grab, entry: GrabEntry): void {
  const forward = (e.key === 'ArrowRight') !== isRtl(host);
  const to = forward
    ? g.side === 'source'
      ? (getIds(host)[0] ?? 'target')
      : undefined
    : g.side === 'source'
      ? undefined
      : 'source';
  if (to === undefined) return;
  void host.moveKeys([g.key], { from: g.side, to }, 'keyboard', 'keyboardDrag').then((r) => {
    if (r.cancelled || !r.movedKeys.length) return;
    getTransferListInternals(host).grab = { ...g, side: to };
    handleSay(host, 'dragOver', {
      title: handleTitleOf(host, to),
      position: handleEntriesFor(host, to).length,
      label: entry.label,
    });
    focusGrabbed(host, to, g.canon);
    host.requestUpdate();
  });
}

/** Drops the grabbed item where it is. */
function dropGrabbed(host: TransferListHost, g: Grab, entry: GrabEntry): void {
  handleSay(host, 'drop', {
    label: entry.label,
    title: handleTitleOf(host, g.side),
    position: handleVisible(host, g.side).findIndex((x) => x.canon === g.canon) + 1,
  });
  handleFire(host, 'dragend', 'onDragEnd', {
    list: g.side,
    keys: [g.key],
    items: [g.key],
    from: g.side,
    to: g.side,
    outcome: 'dropped',
    cancelled: false,
    source: 'keyboard',
  });
}

/** Cancels the grab and restores the list order. */
function cancelGrab(host: TransferListHost, g: Grab): void {
  if (host.value === undefined && !host.controlled)
    getTransferListInternals(host).uncontrolled = g.snapshot;
  handleSay(host, 'cancel');
  handleFire(host, 'dragcancel', 'onDragCancel', {
    reason: 'escape',
    list: g.side,
    keys: [g.key],
  });
  focusGrabbed(host, g.side, g.canon);
}

/** Executes grabKey for WarTransferList. */
export function handleGrabKey(host: TransferListHost, e: KeyboardEvent, side: string, index: number): boolean {
  const internals = getTransferListInternals(host);
  const kd = host.keyboardDrag;
  if (
    kd?.enabled === false ||
    host.dragDrop?.enabled === false ||
    host.dragDrop?.keyboardGrab === false
  )
    return false;
  const entry = handleVisible(host, side)[index];
  if (!entry) return false;
  const g = internals.grab;
  if (!g) return startGrab(host, e, side, index, entry);
  const k = e.key;
  const finish = (): void => {
    internals.grab = undefined;
    host.requestUpdate();
  };
  if (k === 'ArrowUp' || k === 'ArrowDown') moveGrabbedInList(host, g, entry, k === 'ArrowDown' ? 1 : -1);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') moveGrabbedAcross(host, e, g, entry);
  else if (k === 'Enter' || k === ' ') {
    dropGrabbed(host, g, entry);
    finish();
  } else if (k === 'Escape') {
    cancelGrab(host, g);
    finish();
  } else return false;
  e.preventDefault();
  return true;
}
