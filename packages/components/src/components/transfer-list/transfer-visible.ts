import { getSideSelection } from './transfer-selection.js';
import { transferPath, type TransferEntry } from './transfer-model.js';
import { transferFormat } from './transfer-messages.js';
import { transferMatchRanges, transferSortEntries, type TransferRange } from './transfer-search.js';
import { syncEntries, getEntriesFor } from './transfer-entries.js';
import { getSideView, getSideFilter, hasSideFilter, getSortKeys } from './transfer-view.js';
import { getSearchOptions, isEntryPassing, getWorkerSignature } from './transfer-filter.js';
import { isHiddenByTree, getGroupOf, getCollapsedGroups } from './transfer-tree.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets visible entries. */
export function getVisibleEntries(host: WarTransferListHost, side: string): TransferEntry[] {
    const core = getVisibleCore(host, side);
    if (!host.treeMode && !(host.groupBy && host.collapsibleGroups))
      return core;
    const collapsed = getCollapsedGroups(host, side);
    return core.filter((e) => {
      if (host.treeMode && isHiddenByTree(host, side, e.canon)) return false;
      return !(host.groupBy && collapsed.has(getGroupOf(host, e)));
    });
  }

/** Gets visible core. */
export function getVisibleCore(host: WarTransferListHost, side: string): TransferEntry[] {
    const list = getVisibleBase(host, side);
    if (!host.groupBy) return list;
    const cmp =
      host.groupSort ?? ((a: string, b: string) => a.localeCompare(b));
    return list
      .map((e, i) => [e, i] as const)
      .sort(
        (x, y) => cmp(getGroupOf(host, x[0]), getGroupOf(host, y[0])) || x[1] - y[1],
      )
      .map((x) => x[0]);
  }

/** Gets visible base. */
export function getVisibleBase(host: WarTransferListHost, side: string): TransferEntry[] {
    const q = getSideFilter(host, side).trim();
    const view = getSideView(host, side);
    const sig = `${host.rev}|${q}|${JSON.stringify(view.chips)}|${JSON.stringify(view.sort)}|${JSON.stringify(view.options)}|${host.pinned.get(side)?.size ?? 0}|${getWorkerSignature(host, side)}`;
    const hit = host.memo.get(side);
    if (hit && hit.sig === sig) return hit.result;
    const base =
      hit &&
      host.incrementalFilter &&
      q.startsWith(hit.query) &&
      hit.query !== '' &&
      hit.sig.split('|')[0] === String(host.rev) &&
      isMemoInputSame(host, hit.sig, sig)
        ? hit.result
        : undefined;
    const result = computeVisible(host, side, base);
    host.memo.set(side, { sig, result, query: q });
    return result;
  }

/** Tells whether memo input same. */
export function isMemoInputSame(host: WarTransferListHost, a: string, b: string): boolean {
    const pa = a.split('|');
    const pb = b.split('|');
    return pa.slice(2).join('|') === pb.slice(2).join('|');
  }

/** Computes visible. */
export function computeVisible(host: WarTransferListHost, side: string, seed?: TransferEntry[]): TransferEntry[] {
    const all = seed ?? getEntriesFor(host, side);
    const pinned = host.pinned.get(side);
    let list =
      host.filterMode === 'server' || !hasSideFilter(host, side)
        ? all
        : all.filter((e) => isEntryPassing(host, side, e) || pinned?.has(e.canon));
    const keys = getSortKeys(host, side);
    if (keys.length || host.sortComparator)
      list = transferSortEntries(list, keys, {
        locale: host.sortLocale ?? host.loc,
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
            : host.entries.indexOf(e);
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

/** Visible, total and checked counts of one list. */
export function getCounts(host: WarTransferListHost, side: string): Record<string, number | boolean> {
    const total =
      host.filterMode === 'server' && host.remoteTotal.has(side)
        ? (host.remoteTotal.get(side) ?? 0)
        : getEntriesFor(host, side).length;
    const visible = getVisibleEntries(host, side).length;
    const pinned = [...(host.pinned.get(side) ?? [])].filter(
      (k) =>
        !isEntryPassing(host, side,
          host.byCanon.get(k) ?? ({ label: '', item: k } as TransferEntry),
        ),
    ).length;
    return {
      visible,
      total,
      selected: (getSideSelection(host)[side] ?? []).length,
      pinned,
      filtered: hasSideFilter(host, side),
    };
  }

/** Formats count text. */
export function formatCountText(host: WarTransferListHost, side: string): string {
    const c = getCounts(host, side);
    const f = host.countFormat;
    if (typeof f === 'function') return f(c);
    const template = f ?? (c['filtered'] ? '{visible} / {total}' : '{total}');
    return transferFormat(host.messages?.['countTemplate'] ?? template, {
      visible: c['visible'] as number,
      total: c['total'] as number,
      selected: c['selected'] as number,
    });
  }

/** Ranges of a row's label that match its list's query. */
export function getMatchRanges(host: WarTransferListHost, item: unknown, side = 'source'): TransferRange[] {
    syncEntries(host);
    const e = host.entries.find((x) => x.item === item);
    return e
      ? transferMatchRanges(
          e.label,
          getSideFilter(host, side),
          getSearchOptions(host, side),
        )
      : [];
  }
