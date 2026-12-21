import { getFocusPlan, setMovedMark } from './transfer-focus.js';
import { handleAnimationEnd } from './transfer-theme-sync.js';
import { syncHistory, getHistoryDetail } from './transfer-history-actions.js';
import { getValidationSnapshot } from './transfer-validation.js';
import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { type TransferChangeDetail, type TransferBeforeDetail, type TransferResult } from './transfer-types.js';
import { type Buckets } from './transfer-data-types.js';
import { getCanonKey, formatBuckets } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { setSideView, hasSideFilter } from './transfer-view.js';
import { isEntryPassing, applyClearSearch } from './transfer-filter.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getSideTitle, getTranslation } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { getSideSelection, applySelection } from './transfer-selection.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Builds the buckets after the keys leave one list and join another. */
function createNextBuckets(host: WarTransferListHost, keys: TransferKey[], previous: Buckets, from: string, to: string): Buckets {
  const next: Buckets = {};
  for (const id of host.ids) next[id] = [...(previous[id] ?? [])];
  const moving = new Set(keys.map((k) => getCanonKey(host, k)));
  if (from !== 'source')
    next[from] = (next[from] ?? []).filter((k) => !moving.has(getCanonKey(host, k)));
  if (to !== 'source') {
    const dest = next[to] ?? [];
    const have = new Set(dest.map((k) => getCanonKey(host, k)));
    const add = keys.filter((k) => !have.has(getCanonKey(host, k)));
    next[to] = applyTargetMerge(host, dest, add);
  }
  return next;
}

/** Merges new keys into a target list by the insert position or target order. */
function applyTargetMerge(host: WarTransferListHost, dest: TransferKey[], add: TransferKey[]): TransferKey[] {
  const order =
    host.insertPosition === 'start'
      ? 'prepend'
      : host.insertPosition === 'end'
        ? 'append'
        : host.targetOrder;
  const merged = order === 'prepend' ? [...add, ...dest] : [...dest, ...add];
  if (order !== 'source') return merged;
  const pos = new Map(host.entries.map((e, i) => [e.canon, i]));
  return merged
    .slice()
    .sort(
      (a, b) =>
        (pos.get(getCanonKey(host, a)) ?? 1e9) - (pos.get(getCanonKey(host, b)) ?? 1e9),
    );
}

/** Marks, animates and deselects the moved keys. */
function applyMovedFeedback(host: WarTransferListHost, keys: TransferKey[], from: string, to: string): void {
  const moving = new Set(keys.map((k) => getCanonKey(host, k)));
  if (host.highlightMoved) setMovedMark(host, to, keys);
  if (host.animation !== 'none') {
    for (const k of keys) host.entering.add(getCanonKey(host, k));
    handleAnimationEnd(host, keys.length);
  }
  if (host.clearSelectionAfterMove)
    applySelection(host, from,
      (getSideSelection(host)[from] ?? []).filter((k) => !moving.has(getCanonKey(host, k))),
      'transfer',
    );
}

/** Keeps moved items visible, or clears the filter, when they land in a filtered list. */
function applyFilteredTargetFeedback(host: WarTransferListHost, keys: TransferKey[], to: string): void {
  if (to === 'source' || !hasSideFilter(host, to)) return;
  const hiddenIds = keys.filter((k) => {
    const e = host.byCanon.get(getCanonKey(host, k));
    return e ? !isEntryPassing(host, to, e) : false;
  });
  const mode = host.onTransferIntoFiltered;
  if (hiddenIds.length && mode === 'pinVisible') {
    const pin = host.pinned.get(to) ?? new Set<unknown>();
    for (const k of hiddenIds) pin.add(getCanonKey(host, k));
    host.pinned.set(to, pin);
    if (host.pinnedDuration > 0)
      setTimeout(() => {
        for (const k of hiddenIds) pin.delete(getCanonKey(host, k));
        host.requestUpdate();
      }, host.pinnedDuration);
  } else if (hiddenIds.length && mode === 'clearFilter') {
    applyClearSearch(host, to);
    setSideView(host, to, { chips: {} });
  }
  emitTransferEvent(host, 'transferfeedback', 'onTransferFeedback', {
    movedIds: keys,
    hiddenIds,
    list: to,
  });
}

/** Announces the move through the live region. */
function emitMoveAnnouncement(host: WarTransferListHost, keys: TransferKey[], to: string, next: Buckets): void {
  host.announce(
    getTranslation(host, host.announceCounts || host.announcementVerbosity === 'verbose'
        ? 'movedCounts'
        : 'moved',
      {
        count: keys.length,
        title: getSideTitle(host, to),
        source: getEntriesFor(host, 'source').length - (to === 'source' ? 0 : 0),
        target: (next[host.ids[0] ?? 'target'] ?? []).length,
      },
    ),
  );
}

/** Records the move in the undo history. */
function applyMoveHistory(host: WarTransferListHost, previous: Buckets, next: Buckets): void {
  if (!host.history || host.isReplaying) return;
  syncHistory(host);
  host.hist.record(
    getValidationSnapshot(host, previous),
    getValidationSnapshot(host, next),
    'transfer',
    Date.now(),
  );
  emitTransferEvent(host, 'historychange', 'onHistoryChange', getHistoryDetail(host));
}

/** Emits the input, change, transfer and aftertransfer events of a commit. */
function emitCommitEvents(host: WarTransferListHost, detail: TransferChangeDetail, skipped: TransferSkipped[], next: Buckets): void {
  const { value, from, to, movedKeys: keys, trigger } = detail;
  emitTransferEvent(host, 'input',
    'onInput',
    detail as unknown as Record<string, unknown>,
    [value, detail],
  );
  emitTransferEvent(host, 'change',
    'onValueChange',
    detail as unknown as Record<string, unknown>,
    [value, detail],
  );
  const at =
    to === 'source'
      ? -1
      : (next[to] ?? []).findIndex(
          (k) => keys[0] !== undefined && getCanonKey(host, k) === getCanonKey(host, keys[0]),
        );
  emitTransferEvent(host, 'transfer', 'onTransfer', {
    moved: keys,
    from,
    to,
    index: at,
    source: trigger,
    targetKeys: [...(next[to === 'source' ? from : to] ?? [])],
    excluded: [...skipped],
    transactionId: host.tx > 0 ? host.txId : undefined,
  });
  emitTransferEvent(host, 'aftertransfer',
    'onAfterTransfer',
    detail as unknown as Record<string, unknown>,
    [detail],
  );
}

/** Commits a planned move: updates the value, feedback, history and events. */
export function applyCommit(host: WarTransferListHost, keys: TransferKey[], skipped: TransferSkipped[], before: TransferBeforeDetail, previous: Buckets): TransferResult {
  const { from, to, direction, source: trigger } = before;
  const next = createNextBuckets(host, keys, previous, from, to);
  const value = formatBuckets(host, next);
  const detail: TransferChangeDetail = {
    value,
    previousValue: formatBuckets(host, previous),
    direction,
    from,
    to,
    movedKeys: keys,
    movedItems: keys.map((k) => host.byCanon.get(getCanonKey(host, k))?.item ?? k),
    skippedKeys: skipped,
    targetKeys: [...(next[to === 'source' ? from : to] ?? [])],
    trigger,
  };
  const refocus = getFocusPlan(host, from, to, keys, trigger);
  host.rev++;
  if (host.value === undefined && !host.controlled) host.uncontrolled = next;
  applyMovedFeedback(host, keys, from, to);
  applyFilteredTargetFeedback(host, keys, to);
  emitMoveAnnouncement(host, keys, to, next);
  if (refocus) {
    host.pendingFocus = refocus;
    if (!refocus.button) host.focusInternal.set(refocus.side, refocus.canon);
  }
  host.requestUpdate();
  applyMoveHistory(host, previous, next);
  emitCommitEvents(host, detail, skipped, next);
  return { ...detail, cancelled: false };
}

/** Gets selected movable. */
export function getSelectedMovable(host: WarTransferListHost, from: string): TransferKey[] {
    const pool = host.moveHiddenSelected
      ? getEntriesFor(host, from)
      : getVisibleEntries(host, from);
    const sel = new Set((getSideSelection(host)[from] ?? []).map((k) => getCanonKey(host, k)));
    return getTreeKeys(host, from,
      pool.filter((e) => sel.has(e.canon)).map((e) => e.key),
    );
  }

/** Gets tree keys. */
export function getTreeKeys(host: WarTransferListHost, side: string, keys: TransferKey[]): TransferKey[] {
    if (!host.treeMode) return keys;
    const here = new Map(getEntriesFor(host, side).map((e) => [e.canon, e]));
    const set = new Set(keys.map((k) => getCanonKey(host, k)));
    if (host.treeTransferMode === 'parentsAndLeaves') return keys;
    if (host.treeTransferMode === 'topMost')
      return keys.filter((k) => {
        for (
          let p = host.tree.get(getCanonKey(host, k))?.parent;
          p !== undefined;
          p = host.tree.get(p)?.parent
        )
          if (set.has(p)) return false;
        return true;
      });
    const out: TransferKey[] = [];
    const seen = new Set<unknown>();
    const add = (c: unknown): void => {
      const kids = host.tree.get(c)?.children ?? [];
      if (kids.length) kids.forEach(add);
      else if (!seen.has(c) && here.has(c)) {
        seen.add(c);
        out.push(here.get(c)?.key);
      }
    };
    for (const k of keys) add(getCanonKey(host, k));
    return out;
  }
