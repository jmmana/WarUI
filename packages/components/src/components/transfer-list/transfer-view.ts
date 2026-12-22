import { applyPruneToVisible } from './transfer-lifecycle.js';
import { emitTransferEvent } from './transfer-events.js';
import { transferIsRtlLocale } from './transfer-i18n.js';
import { type TransferSortKey } from './transfer-search.js';
import { type TransferViewState } from './transfer-types.js';
import { getFilterState, applyClearSearch, loadRemoteQuery } from './transfer-filter.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets side view. */
export function getSideView(host: WarTransferListHost, side: string): TransferViewState {
    const src = host.filterState ?? undefined;
    const fromState = src?.[side];
    const v =
      (fromState && typeof fromState === 'object' ? fromState : undefined) ??
      host.view[side];
    return {
      query: v?.query ?? '',
      options: v?.options ?? {},
      chips: v?.chips ?? {},
      sort: v?.sort,
    };
  }

/** Gets side filter. */
export function getSideFilter(host: WarTransferListHost, side: string): string {
    const q = getSideView(host, side).query;
    if (q) return q;
    const f = host.filterText;
    if (host.viewTouched.has(side)) return q;
    if (typeof f === 'string') return f;
    return f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined) ?? '';
  }

/** Sets side view. */
export function setSideView(host: WarTransferListHost, side: string, patch: Partial<TransferViewState>): void {
    const cur = { ...getSideView(host, side), query: getSideFilter(host, side) };
    const next = { ...cur, ...patch };
    const state = { ...getFilterState(host), [side]: next };
    if (host.filterState === undefined) {
      host.view[side] = next;
      host.viewTouched.add(side);
      host.pinned.delete(side);
      syncAfterView(host);
    }
    emitTransferEvent(host, 'filterstatechange', 'onFilterStateChange', { state }, [state]);
    loadRemoteQuery(host, side);
  }

/** Syncs after view. */
export function syncAfterView(host: WarTransferListHost): void {
    if (!host.preserveSelectionOnFilter) applyPruneToVisible(host);
    host.requestUpdate();
  }

/** Tells whether it has side filter. */
export function hasSideFilter(host: WarTransferListHost, side: string): boolean {
    const v = getSideView(host, side);
    return (
      getSideFilter(host, side).trim() !== '' ||
      Object.values(v.chips).some((c) => c.length > 0)
    );
  }

/** Gets sort keys. */
export function getSortKeys(host: WarTransferListHost, side: string): TransferSortKey[] {
    const v = getSideView(host, side).sort;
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

/** Tells whether rtl list. */
export function isRtlList(host: WarTransferListHost): boolean {
    if (host.direction === 'rtl') return true;
    if (host.pseudoOptions?.forceRtl && host.locale?.startsWith('qps'))
      return true;
    const own = host.getAttribute('dir');
    if (own === 'rtl' || own === 'ltr') return own === 'rtl';
    if (host.inheritDir) {
      const up = host.parentElement?.closest('[dir=rtl],[dir=ltr]');
      if (up) return up.getAttribute('dir') === 'rtl';
    }
    return transferIsRtlLocale(host.loc);
  }

/** Sorts one list. */
export function setSort(host: WarTransferListHost, side: string, field: string | undefined, direction: 'asc' | 'desc' = 'asc'): void {
    const previous = getSideView(host, side).sort;
    setSideView(host, side, {
      sort: field === undefined ? undefined : { field, direction },
    });
    emitTransferEvent(host, 'sortchange', 'onSortChange', { list: side, field, direction });
    emitTransferEvent(host, 'sort', '__none', {
      list: side,
      field,
      direction,
      previous: previous ? { ...previous } : undefined,
      source: host.sortSource,
    });
  }

/** Sets the chosen values of one chip field. */
export function setChipFilter(host: WarTransferListHost, side: string, field: string, values: readonly unknown[]): void {
    const chips = { ...getSideView(host, side).chips, [field]: [...values] };
    setSideView(host, side, { chips });
    emitTransferEvent(host, 'chipfilterchange', 'onChipFilterChange', {
      list: side,
      field,
      values: [...values],
    });
  }

/** Sets filters reset. */
export function setFiltersReset(host: WarTransferListHost, side: string): void {
    applyClearSearch(host, side);
    setSideView(host, side, { chips: {}, sort: undefined });
  }
