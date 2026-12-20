import { handleFilterOf, handleViewOf, hasFilter } from './transfer-list-filter-state.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getLoc } from './transfer-list-messages.js';
import { handleC, handleEnsure, handleEntriesFor } from './transfer-list-model.js';
import { handleCollapsedGroups, handleGroupOf, handleHiddenByTree } from './transfer-list-tree-groups.js';
import { transferPath } from './transfer-model.js';
import type { TransferEntry } from './transfer-model.js';
import { transferMatchEntry, transferMatchRanges, transferSortEntries } from './transfer-search.js';
import type { TransferRange, TransferSearchOptions, TransferSortKey } from './transfer-search.js';

/** Executes visible for WarTransferList. */
export function handleVisible(host: TransferListHost, side: string): TransferEntry[] {
  const core = handleVisibleCore(host, side);
  if (!host.treeMode && !(host.groupBy && host.collapsibleGroups))
    return core;
  const collapsed = handleCollapsedGroups(host, side);
  return core.filter((e) => {
    if (host.treeMode && handleHiddenByTree(host, side, e.canon)) return false;
    return !(host.groupBy && collapsed.has(handleGroupOf(host, e)));
  });
}

/** Executes visibleCore for WarTransferList. */
export function handleVisibleCore(host: TransferListHost, side: string): TransferEntry[] {
  const list = handleVisibleBase(host, side);
  if (!host.groupBy) return list;
  const cmp =
    host.groupSort ?? ((a: string, b: string) => a.localeCompare(b));
  return list
    .map((e, i) => [e, i] as const)
    .sort(
      (x, y) => cmp(handleGroupOf(host, x[0]), handleGroupOf(host, y[0])) || x[1] - y[1],
    )
    .map((x) => x[0]);
}

/** Executes searchOpts for WarTransferList. */
export function handleSearchOpts(host: TransferListHost, side: string): TransferSearchOptions {
  const own = side === 'source' ? host.sourceSearch : host.targetSearch;
  const sens = host.searchSensitivity;
  return {
    locale: host.searchLocale ?? host.sortLocale ?? getLoc(host),
    ...(sens
      ? {
          caseSensitive: sens === 'case' || sens === 'variant',
          ignoreDiacritics: sens === 'base' || sens === 'case',
        }
      : {}),
    ...host.searchOptions,
    ...own,
    ...handleViewOf(host, side).options,
  };
}

/** Executes passes for WarTransferList. */
export function handlePasses(host: TransferListHost, side: string, e: TransferEntry): boolean {
  const internals = getTransferListInternals(host);
  const q = handleFilterOf(host, side).trim();
  const opts = handleSearchOpts(host, side);
  if (q && host.filterStrategy === 'worker') {
    const w = internals.workerResult.get(side);
    if (w && w.query === q)
      return w.keys.has(e.canon) && handleChipsPass(host, side, e);
    if (!internals.workerFailed) return true;
  }
  if (q && host.filterFn) {
    host.filterCalls++;
    return host.filterFn(e.item, q) && handleChipsPass(host, side, e);
  }
  if (q) {
    const base = transferMatchEntry(e, q, opts);
    const pred = host.filterPredicate;
    if (pred) {
      const terms = q.split(/\s+/).filter(Boolean);
      const ok = pred(e.item, q, {
        list: side,
        normalizedQuery: q.toLowerCase(),
        terms,
        locale: opts.locale,
        fields: opts.fields ?? ['label'],
      });
      const mode = host.filterPredicateMode;
      if (
        !(mode === 'replace' ? ok : mode === 'and' ? base && ok : base || ok)
      )
        return false;
    } else if (!base) return false;
  }
  for (const [field, values] of Object.entries(handleViewOf(host, side).chips)) {
    if (!values.length) continue;
    const v = transferPath(e.item, field);
    if (!values.some((x) => handleC(host, x) === handleC(host, v))) return false;
  }
  return true;
}

/** Executes chipsPass for WarTransferList. */
export function handleChipsPass(host: TransferListHost, side: string, e: TransferEntry): boolean {
  for (const [field, values] of Object.entries(handleViewOf(host, side).chips)) {
    if (!values.length) continue;
    const v = transferPath(e.item, field);
    if (!values.some((x) => handleC(host, x) === handleC(host, v))) return false;
  }
  return true;
}

/** Executes runWorker for WarTransferList. */
export function handleRunWorker(host: TransferListHost, side: string, q: string): void {
  const internals = getTransferListInternals(host);
  if (host.filterStrategy !== 'worker' || !host.workerFilterFactory || !q)
    return;
  try {
    internals.worker ??= host.workerFilterFactory();
    const w = internals.worker;
    const id = ++internals.workerId;
    const entries = handleEntriesFor(host, side);
    w.onmessage = (ev) => {
      if (ev.data.id !== internals.workerId) return;
      internals.workerResult.set(side, {
        query: q,
        keys: new Set(ev.data.matches.map((i) => entries[i]?.canon)),
      });
      internals.rev++;
      host.requestUpdate();
    };
    w.onerror = (err) => {
      internals.workerFailed = host.workerFallback;
      host.onWorkerError?.(err);
      internals.rev++;
      host.requestUpdate();
    };
    w.postMessage({ id, query: q, labels: entries.map((e) => e.label) });
  } catch (err) {
    internals.workerFailed = host.workerFallback;
    host.onWorkerError?.(err);
  }
}

/** Executes sortKeys for WarTransferList. */
export function handleSortKeys(host: TransferListHost, side: string): TransferSortKey[] {
  const v = handleViewOf(host, side).sort;
  const type = (field?: string) =>
    host.sortFields?.find((f) => f.field === field)?.type;
  if (v)
    return [{ field: v.field, direction: v.direction, type: type(v.field) }];
  if (host.sortKeys?.length) return [...host.sortKeys];
  if (host.sortBy)
    return [
      {
        field: host.sortBy,
        direction: host.sortDirection,
        type: type(host.sortBy),
      },
    ];
  return [];
}

/** Executes visibleBase for WarTransferList. */
export function handleVisibleBase(host: TransferListHost, side: string): TransferEntry[] {
  const internals = getTransferListInternals(host);
  const q = handleFilterOf(host, side).trim();
  const view = handleViewOf(host, side);
  const sig = `${internals.rev}|${q}|${JSON.stringify(view.chips)}|${JSON.stringify(view.sort)}|${JSON.stringify(view.options)}|${internals.pinned.get(side)?.size ?? 0}|${handleWorkerSig(host, side)}`;
  const hit = internals.memo.get(side);
  if (hit && hit.sig === sig) return hit.result;
  const base =
    hit &&
    host.incrementalFilter &&
    q.startsWith(hit.query) &&
    hit.query !== '' &&
    hit.sig.split('|')[0] === String(internals.rev) &&
    handleMemoInputsSame(host, hit.sig, sig)
      ? hit.result
      : undefined;
  const result = handleVisibleCompute(host, side, base);
  internals.memo.set(side, { sig, result, query: q });
  return result;
}

/** Executes memoInputsSame for WarTransferList. */
export function handleMemoInputsSame(host: TransferListHost, a: string, b: string): boolean {
  const pa = a.split('|');
  const pb = b.split('|');
  return pa.slice(2).join('|') === pb.slice(2).join('|');
}

/** Executes workerSig for WarTransferList. */
export function handleWorkerSig(host: TransferListHost, side: string): string {
  const internals = getTransferListInternals(host);
  const r = internals.workerResult.get(side);
  return r ? `${r.query}:${r.keys.size}` : '';
}

/** Executes visibleCompute for WarTransferList. */
export function handleVisibleCompute(host: TransferListHost, side: string, seed?: TransferEntry[]): TransferEntry[] {
  const internals = getTransferListInternals(host);
  const all = seed ?? handleEntriesFor(host, side);
  const pinned = internals.pinned.get(side);
  let list =
    host.filterMode === 'server' || !hasFilter(host, side)
      ? all
      : all.filter((e) => handlePasses(host, side, e) || pinned?.has(e.canon));
  const keys = handleSortKeys(host, side);
  if (keys.length || host.sortComparator)
    list = transferSortEntries(list, keys, {
      locale: host.sortLocale ?? getLoc(host),
      collation: host.sortCollation ?? host.collatorOptions,
      nullsPosition: host.nullsPosition,
      comparator: host.sortComparator,
    });
  else if (host.keepSourceOrder && side !== 'source') {
    const pos = (e: TransferEntry): unknown =>
      typeof host.orderKey === 'function'
        ? host.orderKey(e.item)
        : host.orderKey
          ? transferPath(e.item, host.orderKey)
          : internals.entries.indexOf(e);
    list = [...list].sort((a, b) => {
      const x = pos(a);
      const y = pos(b);
      return typeof x === 'number' && typeof y === 'number'
        ? x - y
        : String(x).localeCompare(String(y));
    });
  }
  return list;
}

/** Executes getMatchRanges for WarTransferList. */
export function getMatchRanges(host: TransferListHost, item: unknown, side = 'source'): TransferRange[] {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const e = internals.entries.find((x) => x.item === item);
  return e
    ? transferMatchRanges(
        e.label,
        handleFilterOf(host, side),
        handleSearchOpts(host, side),
      )
    : [];
}
