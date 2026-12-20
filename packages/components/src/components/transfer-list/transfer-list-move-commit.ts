import type { TransferBeforeDetail, TransferChangeDetail, TransferResult, TransferTrigger } from './transfer-list-api-types.js';
import type { Buckets } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import { hasFilter, setView } from './transfer-list-filter-state.js';
import { focusPlan } from './transfer-list-focus.js';
import { handleHistoryDetail, syncHistory } from './transfer-list-history.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { handleT } from './transfer-list-messages.js';
import { getIds, handleBuckets, handleC, handleEnsure, handleEntriesFor, handleOut, handleSnap, parse } from './transfer-list-model.js';
import { handleAnimEnd, handleMovedMark } from './transfer-list-motion.js';
import { handleCommitSelection, handleSel } from './transfer-list-selection.js';
import { handlePasses } from './transfer-list-visible-entries.js';
import type { TransferKey, TransferSkipped } from './transfer-model.js';

/** Executes reset for WarTransferList. */
export function handleReset(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const scope = host.resetScope;
  if (!handleFire(host, 'beforereset', '__none', { scope }, [], true)) return;
  internals.rev++;
  internals.uncontrolled = parse(host, host.defaultValue ?? []);
  internals.selection = { ...(host.defaultSelectedKeys ?? {}) };
  if (scope === 'all') {
    for (const id of ['source', ...getIds(host)]) {
      host.clearSearch(id);
      setView(host, id, { chips: {}, sort: undefined });
    }
    internals.hist.clear();
    internals.custom = '';
    internals.base = handleSnap(host);
    internals.touched = false;
    internals.submitted = false;
    internals.shown = undefined;
  }
  host.requestUpdate();
  handleFire(host, 'reset', 'onReset', { scope, value: host.getValue() });
}

/** Builds a move result that moved nothing, with optional overrides. */
export function createEmptyMoveResult(host: TransferListHost, route: { direction: TransferResult['direction']; from: string; to: string }, trigger: TransferTrigger, over: Partial<TransferResult> & { skipped?: unknown[] } = {}): TransferResult {
  const b = handleBuckets(host);
  return {
    value: handleOut(host, b),
    previousValue: handleOut(host, b),
    ...route,
    movedKeys: [],
    movedItems: [],
    skippedKeys: [],
    targetKeys: [...(b[route.to] ?? [])],
    trigger,
    cancelled: true,
    ...over,
  };
}

/** Executes emptyResult for WarTransferList. */
export function handleEmptyResult(host: TransferListHost): TransferResult {
  return createEmptyMoveResult(host, { direction: undefined, from: 'source', to: getIds(host)[0] ?? 'target' }, 'api', { targetKeys: [], skipped: [] });
}

/** Builds the buckets after moving the keys out of one list and into another. */
function computeNextBuckets(host: TransferListHost, keys: TransferKey[], route: { from: string; to: string }, previous: Buckets): Buckets {
  const internals = getTransferListInternals(host);
  const { from, to } = route;
  const next: Buckets = {};
  for (const id of getIds(host)) next[id] = [...(previous[id] ?? [])];
  const moving = new Set(keys.map((k) => handleC(host, k)));
  if (from !== 'source')
    next[from] = (next[from] ?? []).filter((k) => !moving.has(handleC(host, k)));
  if (to === 'source') return next;
  const dest = next[to] ?? [];
  const have = new Set(dest.map((k) => handleC(host, k)));
  const add = keys.filter((k) => !have.has(handleC(host, k)));
  const order =
    host.insertPosition === 'start'
      ? 'prepend'
      : host.insertPosition === 'end'
        ? 'append'
        : host.targetOrder;
  let merged = order === 'prepend' ? [...add, ...dest] : [...dest, ...add];
  if (order === 'source') {
    const pos = new Map(internals.entries.map((e, i) => [e.canon, i]));
    merged = merged
      .slice()
      .sort(
        (a, b) =>
          (pos.get(handleC(host, a)) ?? 1e9) - (pos.get(handleC(host, b)) ?? 1e9),
      );
  }
  next[to] = merged;
  return next;
}

/** Marks, animates and deselects the moved keys. */
function applyMovedFeedback(host: TransferListHost, keys: TransferKey[], route: { from: string; to: string }): void {
  const internals = getTransferListInternals(host);
  const { from, to } = route;
  if (host.highlightMoved) handleMovedMark(host, to, keys);
  if (host.animation !== 'none') {
    for (const k of keys) internals.entering.add(handleC(host, k));
    handleAnimEnd(host, keys.length);
  }
  if (host.clearSelectionAfterMove) {
    const moving = new Set(keys.map((k) => handleC(host, k)));
    handleCommitSelection(
      host,
      from,
      (handleSel(host)[from] ?? []).filter((k) => !moving.has(handleC(host, k))),
      'transfer',
    );
  }
}

/** Pins or clears the filter when moved items land hidden by a filter. */
function handleFilteredLanding(host: TransferListHost, to: string, keys: TransferKey[]): void {
  const internals = getTransferListInternals(host);
  if (to === 'source' || !hasFilter(host, to)) return;
  const hiddenIds = keys.filter((k) => {
    const e = internals.byCanon.get(handleC(host, k));
    return e ? !handlePasses(host, to, e) : false;
  });
  const mode = host.onTransferIntoFiltered;
  if (hiddenIds.length && mode === 'pinVisible') {
    const pin = internals.pinned.get(to) ?? new Set<unknown>();
    for (const k of hiddenIds) pin.add(handleC(host, k));
    internals.pinned.set(to, pin);
    if (host.pinnedDuration > 0)
      setTimeout(() => {
        for (const k of hiddenIds) pin.delete(handleC(host, k));
        host.requestUpdate();
      }, host.pinnedDuration);
  } else if (hiddenIds.length && mode === 'clearFilter') {
    host.clearSearch(to);
    setView(host, to, { chips: {} });
  }
  handleFire(host, 'transferfeedback', 'onTransferFeedback', {
    movedIds: keys,
    hiddenIds,
    list: to,
  });
}

/** Announces the move to assistive technology. */
function announceMove(host: TransferListHost, to: string, count: number, next: Buckets): void {
  host.announce(
    handleT(
      host,
      host.announceCounts || host.announcementVerbosity === 'verbose' ? 'movedCounts' : 'moved',
      {
        count,
        title: handleTitleOf(host, to),
        source: handleEntriesFor(host, 'source').length,
        target: (next[getIds(host)[0] ?? 'target'] ?? []).length,
      },
    ),
  );
}

/** Emits input, change, transfer and aftertransfer for a committed move. */
function emitTransferEvents(host: TransferListHost, detail: TransferChangeDetail, next: Buckets, skipped: TransferSkipped[]): void {
  const internals = getTransferListInternals(host);
  const { from, to, movedKeys: keys, trigger, value } = detail;
  const raw = detail as unknown as Record<string, unknown>;
  handleFire(host, 'input', 'onInput', raw, [value, detail]);
  handleFire(host, 'change', 'onValueChange', raw, [value, detail]);
  const at =
    to === 'source'
      ? -1
      : (next[to] ?? []).findIndex(
          (k) => keys[0] !== undefined && handleC(host, k) === handleC(host, keys[0]),
        );
  handleFire(host, 'transfer', 'onTransfer', {
    moved: keys,
    from,
    to,
    index: at,
    source: trigger,
    targetKeys: [...(next[to === 'source' ? from : to] ?? [])],
    excluded: [...skipped],
    transactionId: internals.tx > 0 ? internals.txId : undefined,
  });
  handleFire(host, 'aftertransfer', 'onAfterTransfer', raw, [detail]);
}

/** Executes commit for WarTransferList. */
export function handleCommit(host: TransferListHost, keys: TransferKey[], skipped: TransferSkipped[], before: TransferBeforeDetail, previous: Buckets,): TransferResult {
  const internals = getTransferListInternals(host);
  const { from, to, direction, source: trigger } = before;
  const next = computeNextBuckets(host, keys, { from, to }, previous);
  const value = handleOut(host, next);
  const detail: TransferChangeDetail = {
    value,
    previousValue: handleOut(host, previous),
    direction,
    from,
    to,
    movedKeys: keys,
    movedItems: keys.map((k) => internals.byCanon.get(handleC(host, k))?.item ?? k),
    skippedKeys: skipped,
    targetKeys: [...(next[to === 'source' ? from : to] ?? [])],
    trigger,
  };
  const refocus = focusPlan(host, from, to, keys, trigger);
  internals.rev++;
  if (host.value === undefined && !host.controlled) internals.uncontrolled = next;
  applyMovedFeedback(host, keys, { from, to });
  handleFilteredLanding(host, to, keys);
  announceMove(host, to, keys.length, next);
  if (refocus) {
    internals.pendingFocus = refocus;
    if (!refocus.button) internals.focus.set(refocus.side, refocus.canon);
  }
  host.requestUpdate();
  if (host.history && !internals.replaying) {
    syncHistory(host);
    internals.hist.record(handleSnap(host, previous), handleSnap(host, next), 'transfer', Date.now());
    handleFire(host, 'historychange', 'onHistoryChange', handleHistoryDetail(host));
  }
  emitTransferEvents(host, detail, next, skipped);
  return { ...detail, cancelled: false };
}
