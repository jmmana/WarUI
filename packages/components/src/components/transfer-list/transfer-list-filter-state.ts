import type { TransferFilterState, TransferViewState } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds } from './transfer-list-model.js';
import { handleQueryRemote } from './transfer-list-remote.js';
import { handlePruneToVisible } from './transfer-list-selection.js';

/** Executes viewOf for WarTransferList. */
export function handleViewOf(host: TransferListHost, side: string): TransferViewState {
  const internals = getTransferListInternals(host);
  const src = host.filterState ?? undefined;
  const fromState = src?.[side];
  const v =
    (fromState && typeof fromState === 'object' ? fromState : undefined) ??
    internals.view[side];
  return {
    query: v?.query ?? '',
    options: v?.options ?? {},
    chips: v?.chips ?? {},
    sort: v?.sort,
  };
}

/** Executes filterOf for WarTransferList. */
export function handleFilterOf(host: TransferListHost, side: string): string {
  const internals = getTransferListInternals(host);
  const q = handleViewOf(host, side).query;
  if (q) return q;
  const f = host.filterText;
  if (internals.viewTouched.has(side)) return q;
  if (typeof f === 'string') return f;
  return f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined) ?? '';
}

/** Executes getFilterState for WarTransferList. */
export function getFilterState(host: TransferListHost): TransferFilterState {
  const out: TransferFilterState = { version: 1 };
  for (const side of ['source', ...getIds(host)]) {
    const v = handleViewOf(host, side);
    out[side] = { ...v, query: handleFilterOf(host, side) };
  }
  return out;
}

/** Executes setFilterState for WarTransferList. */
export function setFilterState(host: TransferListHost, state: TransferFilterState): void {
  const internals = getTransferListInternals(host);
  if (host.filterState === undefined) {
    for (const side of Object.keys(state)) {
      const v = state[side];
      if (v && typeof v === 'object') {
        internals.view[side] = { ...v };
        internals.viewTouched.add(side);
        internals.raw.delete(side);
      }
    }
    handleAfterView(host);
  }
  handleFire(host, 'filterstatechange', 'onFilterStateChange', { state }, [state]);
}

/** Executes setView for WarTransferList. */
export function setView(host: TransferListHost, side: string, patch: Partial<TransferViewState>): void {
  const internals = getTransferListInternals(host);
  const cur = { ...handleViewOf(host, side), query: handleFilterOf(host, side) };
  const next = { ...cur, ...patch };
  const state = { ...host.getFilterState(), [side]: next };
  if (host.filterState === undefined) {
    internals.view[side] = next;
    internals.viewTouched.add(side);
    internals.pinned.delete(side);
    handleAfterView(host);
  }
  handleFire(host, 'filterstatechange', 'onFilterStateChange', { state }, [state]);
  handleQueryRemote(host, side);
}

/** Executes afterView for WarTransferList. */
export function handleAfterView(host: TransferListHost): void {
  if (!host.preserveSelectionOnFilter) handlePruneToVisible(host);
  host.requestUpdate();
}

/** Executes hasFilter for WarTransferList. */
export function hasFilter(host: TransferListHost, side: string): boolean {
  const v = handleViewOf(host, side);
  return (
    handleFilterOf(host, side).trim() !== '' ||
    Object.values(v.chips).some((c) => c.length > 0)
  );
}

/** Executes setSort for WarTransferList. */
export function setSort(host: TransferListHost, side: string, field: string | undefined, direction: 'asc' | 'desc' = 'asc',): void {
  const internals = getTransferListInternals(host);
  const previous = handleViewOf(host, side).sort;
  setView(host, side, {
    sort: field === undefined ? undefined : { field, direction },
  });
  handleFire(host, 'sortchange', 'onSortChange', { list: side, field, direction });
  handleFire(host, 'sort', '__none', {
    list: side,
    field,
    direction,
    previous: previous ? { ...previous } : undefined,
    source: internals.sortSource,
  });
}

/** Executes setChipFilter for WarTransferList. */
export function setChipFilter(host: TransferListHost, side: string, field: string, values: readonly unknown[]): void {
  const chips = { ...handleViewOf(host, side).chips, [field]: [...values] };
  setView(host, side, { chips });
  handleFire(host, 'chipfilterchange', 'onChipFilterChange', {
    list: side,
    field,
    values: [...values],
  });
}

/** Executes resetAll for WarTransferList. */
export function handleResetAll(host: TransferListHost, side: string): void {
  host.clearSearch(side);
  setView(host, side, { chips: {}, sort: undefined });
}

/** Executes refilter for WarTransferList. */
export function handleRefilter(host: TransferListHost, side?: string): void {
  void side;
  host.requestUpdate();
}
