import { transferReorder, transferShift } from './transfer-dnd.js';
import { handleSay } from './transfer-list-announcements.js';
import type { TransferChangeDetail } from './transfer-list-api-types.js';
import { handleFire } from './transfer-list-events.js';
import { handleActive } from './transfer-list-focus.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleBuckets, handleC, handleEnsure, handleEntriesFor, handleOut, isObject } from './transfer-list-model.js';
import { handleSel } from './transfer-list-selection.js';
import { transferPath } from './transfer-model.js';
import type { TransferEntry, TransferKey } from './transfer-model.js';

/** Stores a new list order and fires the value change for target lists. */
function applyOrder(host: TransferListHost, side: string, next: TransferKey[], keys: readonly TransferKey[]): void {
  const internals = getTransferListInternals(host);
  if (side === 'source') {
    if (!host.controlled) internals.sourceOrder = next.map((k) => handleC(host, k));
    return;
  }
  const buckets = handleBuckets(host);
  const previous = handleOut(host, buckets);
  buckets[side] = next;
  if (host.value === undefined && !host.controlled) internals.uncontrolled = buckets;
  const value = handleOut(host, buckets);
  const change: TransferChangeDetail = {
    value,
    previousValue: previous,
    direction: undefined,
    from: side,
    to: side,
    movedKeys: [...keys],
    movedItems: keys.map((k) => internals.byCanon.get(handleC(host, k))?.item ?? k),
    skippedKeys: [],
    targetKeys: next,
    trigger: 'api',
  };
  handleFire(host, 'change', 'onValueChange', change as unknown as Record<string, unknown>, [value, change]);
}

/** Announces a reorder and moves focus to the moved row. */
function announceReorder(host: TransferListHost, side: string, next: TransferKey[], keys: readonly TransferKey[], to: number, trigger: string): void {
  const internals = getTransferListInternals(host);
  const moved = keys[0] === undefined ? undefined : internals.byCanon.get(handleC(host, keys[0]));
  if (!moved) return;
  handleSay(host, 'reorder', { label: moved.label, position: to + 1, total: next.length });
  if (handleActive(host) || trigger === 'keyboard') {
    internals.pendingFocus = { side, canon: moved.canon };
    internals.focus.set(side, moved.canon);
  }
}

/** Executes commitOrder for WarTransferList. */
export function handleCommitOrder(host: TransferListHost, side: string, current: TransferKey[], next: TransferKey[], keys: readonly TransferKey[], from: number, trigger: string): boolean {
  const to = next.findIndex((k) => keys.some((m) => handleC(host, m) === handleC(host, k)));
  const detail = {
    itemIds: [...keys],
    fromIndex: from,
    toIndex: to,
    list: side,
    trigger,
    moved: [...keys],
    fromIndices: keys.map((m) => current.findIndex((k) => handleC(host, k) === handleC(host, m))),
    order: next,
    source: trigger,
  };
  if (!handleFire(host, 'beforereorder', '__none', detail, [], true)) return false;
  applyOrder(host, side, next, keys);
  announceReorder(host, side, next, keys, to, trigger);
  host.requestUpdate();
  handleFire(host, 'reorder', 'onReorder', detail);
  handleFire(host, 'orderchange', 'onOrderChange', { list: side, order: next });
  return true;
}

/** Executes shift for WarTransferList. */
export function handleShift(host: TransferListHost, side: string, step: 'up' | 'down' | 'top' | 'bottom'): boolean {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const current =
    side === 'source'
      ? handleEntriesFor(host, 'source').map((e) => e.key)
      : [...(handleBuckets(host)[side] ?? [])];
  const chosen = (handleSel(host)[side] ?? []).filter((k) => !internals.pinnedKey(k));
  if (!chosen.length || !canReorder(host, side)) return false;
  const next = transferShift(
    current,
    chosen,
    step,
    (k) => handleC(host, k),
    internals.pinnedKey,
  );
  if (next.every((k, i) => handleC(host, k) === handleC(host, current[i]))) return false;
  const from = current.findIndex((k) =>
    chosen.some((m) => handleC(host, m) === handleC(host, k)),
  );
  return handleCommitOrder(host, side, current, next, chosen, from, 'button');
}

/** Executes moveUp for WarTransferList. */
export function handleMoveUp(host: TransferListHost, side = 'target'): boolean {
  return handleShift(host, side, 'up');
}

/** Executes moveDown for WarTransferList. */
export function handleMoveDown(host: TransferListHost, side = 'target'): boolean {
  return handleShift(host, side, 'down');
}

/** Executes moveToTop for WarTransferList. */
export function handleMoveToTop(host: TransferListHost, side = 'target'): boolean {
  return handleShift(host, side, 'top');
}

/** Executes moveToBottom for WarTransferList. */
export function handleMoveToBottom(host: TransferListHost, side = 'target'): boolean {
  return handleShift(host, side, 'bottom');
}

/** Executes reorder for WarTransferList. */
export function handleReorder(host: TransferListHost, side: string, keys: readonly TransferKey[], index: number, trigger: string,): boolean {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const current =
    side === 'source'
      ? handleEntriesFor(host, 'source').map((e) => e.key)
      : [...(handleBuckets(host)[side] ?? [])];
  const from = current.findIndex((k) =>
    keys.some((m) => handleC(host, m) === handleC(host, k)),
  );
  const before = current
    .slice(0, Math.max(0, index))
    .filter((k) => !keys.some((m) => handleC(host, m) === handleC(host, k))).length;
  const next = transferReorder(
    current,
    keys,
    before,
    (k) => handleC(host, k),
    internals.pinnedKey,
  );
  if (next.every((k, i) => handleC(host, k) === handleC(host, current[i]))) return false;
  return handleCommitOrder(host, side, current, next, keys, from, trigger);
}

/** Executes canReorder for WarTransferList. */
export function canReorder(host: TransferListHost, side: string): boolean {
  const r = host.reorderable;
  if (r === undefined || r === true || r === 'target')
    return side !== 'source';
  if (r === false || r === 'none') return false;
  if (r === 'both') return true;
  if (r === 'source') return side === 'source';
  return side === 'source' ? r.source === true : r.target !== false;
}

/** Executes isPinned for WarTransferList. */
export function isPinned(host: TransferListHost, e: TransferEntry | undefined): boolean {
  return Boolean(
    e && isObject(e.item) && transferPath(e.item, host.pinnedField) === true,
  );
}

/** Handles pinnedKey callback for WarTransferList. */
export function handlePinnedKey(host: TransferListHost, k: TransferKey): boolean {
  const internals = getTransferListInternals(host);
  return isPinned(host, internals.byCanon.get(handleC(host, k)));
}
