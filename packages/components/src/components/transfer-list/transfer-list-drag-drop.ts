import { handleSay } from './transfer-list-announcements.js';
import type { TransferDirection } from './transfer-list-api-types.js';
import type { DragOver, DragState, TransferDropContext } from './transfer-list-data-types.js';
import { handleDrop } from './transfer-list-drop-handling.js';
import { handleFire } from './transfer-list-events.js';
import { getTransferListHost } from './transfer-list-host.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleBuckets, handleC, handleGroupName, isObject } from './transfer-list-model.js';
import { handleAllowed } from './transfer-list-move.js';
import { handleHit, sharedDragState } from './transfer-list-pointer-drag.js';
import { canReorder } from './transfer-list-reorder.js';
import type { WarTransferList } from './war-transfer-list.js';

type Verdict = { allowed: boolean; reason?: string };

/** Checks the target list rules of a drop and returns a rejection reason. */
function resolveTargetRejection(self: TransferListHost, host: WarTransferList, side: string, from: string, keys: readonly unknown[], type: unknown): string | undefined {
  if (host !== self) {
    const g = handleGroupName(getTransferListHost(host));
    if (!g || g !== handleGroupName(self)) return 'group';
    return host.acceptsTypes && !host.acceptsTypes.includes(type) ? 'type' : undefined;
  }
  if (from === side) return canReorder(self, side) ? undefined : 'reorder-disabled';
  const dir: TransferDirection | undefined = side === 'source' ? 'toSource' : from === 'source' ? 'toTarget' : undefined;
  if (!handleAllowed(getTransferListHost(host), dir)) return 'direction';
  if (side !== 'source' && host.maxTargetItems !== undefined) {
    const have = handleBuckets(getTransferListHost(host))[side]?.length ?? 0;
    if (have + keys.length > host.maxTargetItems) return 'limit';
  }
  return undefined;
}

/** Checks the per-item allowed lists of a drop. */
function hasDisallowedList(self: TransferListHost, side: string, from: string, keys: readonly unknown[]): boolean {
  const internals = getTransferListInternals(self);
  return keys.some((k) => {
    const e = internals.byCanon.get(handleC(self, k));
    const lists = e && isObject(e.item) ? e.item['allowedLists'] : undefined;
    return Array.isArray(lists) && !lists.includes(side) && from !== side;
  });
}

/** Evaluates the custom drop rules and returns the first rejection. */
function resolveRuleRejection(host: WarTransferList, ctx: TransferDropContext): string | undefined {
  for (const rule of [...(host.dropRules ?? []), ...(host.canDrop ? [host.canDrop] : [])]) {
    const r = rule(ctx);
    if (!(typeof r === 'boolean' ? r : r.allowed)) return typeof r === 'object' ? (r.reason ?? 'rule') : 'rule';
  }
  return undefined;
}

/** Executes verdict for WarTransferList. */
export function handleVerdict(self: TransferListHost, host: WarTransferList, side: string, index: number): Verdict {
  const d = getTransferListInternals(self).drag;
  const keys = d?.keys ?? sharedDragState.current?.keys ?? [];
  const from = d?.side ?? 'source';
  const reason =
    resolveTargetRejection(self, host, side, from, keys, d?.type) ??
    (hasDisallowedList(self, side, from, keys) ? 'not-allowed-list' : undefined) ??
    resolveRuleRejection(host, { items: keys, from, to: side, index });
  return reason ? { allowed: false, reason } : { allowed: true };
}

/** Executes pointerUp for WarTransferList. */
export function handlePointerUp(host: TransferListHost, ev: PointerEvent): void {
  const internals = getTransferListInternals(host);
  const d = internals.drag;
  if (!d) return;
  if (!d.active) {
    handleEndDrag(host);
    return;
  }
  const hit = handleHit(host, ev);
  handleSuppressClick(host);
  if (!hit) {
    host.cancelDrag('outside');
    return;
  }
  void handleDrop(host, hit);
}

/** Executes suppressClick for WarTransferList. */
export function handleSuppressClick(host: TransferListHost): void {
  const stop = (e: Event): void => {
    if (e.composedPath().includes(host)) e.stopPropagation();
  };
  window.addEventListener('click', stop, { capture: true, once: true });
  setTimeout(
    () => window.removeEventListener('click', stop, { capture: true }),
    0,
  );
}

/** Executes endDrag for WarTransferList. */
export function handleEndDrag(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const d = internals.drag;
  if (d?.timer) clearTimeout(d.timer);
  for (const [name, fn] of internals.listeners)
    window.removeEventListener(name, fn);
  internals.listeners = [];
  internals.drag = undefined;
  internals.over = undefined;
  sharedDragState.current = undefined;
  host.requestUpdate();
}

/** Executes cancelDrag for WarTransferList. */
export function handleCancelDrag(host: TransferListHost, reason: | 'escape' | 'outside' | 'pointer-lost' | 'programmatic' | 'rule' = 'programmatic',): void {
  const internals = getTransferListInternals(host);
  const d = internals.drag;
  const active = d?.active ?? false;
  handleEndDrag(host);
  if (d && active) {
    handleFire(host, 'dragcancel', 'onDragCancel', {
      reason,
      list: d.side,
      keys: d.keys,
    });
    handleFire(host, 'dragend', 'onDragEnd', {
      list: d.side,
      keys: d.keys,
      items: d.keys,
      from: d.side,
      outcome: 'cancelled',
      cancelled: true,
      source: d.pointerType,
    });
    handleSay(host, 'cancel');
  }
}

/** Executes reject for WarTransferList. */
export function handleReject(host: TransferListHost, d: DragState, reason: string, hit: DragOver): void {
  handleFire(host, 'droprejected', 'onDropRejected', {
    reason,
    items: d.keys,
    from: d.side,
    to: hit.side,
    index: hit.index,
  });
  handleSay(host, 'rejected', { reason });
  handleFire(host, 'dragend', 'onDragEnd', {
    list: d.side,
    keys: d.keys,
    items: d.keys,
    from: d.side,
    to: hit.side,
    index: hit.index,
    outcome: 'invalid',
    cancelled: true,
    source: d.pointerType,
  });
  handleEndDrag(host);
}
