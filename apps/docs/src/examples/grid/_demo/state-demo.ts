import { createStateKit, type FilterBridge, type StateBridges, type StateKit, type StateKitOptions } from '@warlockcode/warui-core';
import { createPeopleGrid, peopleColumns } from './index.js';

/** Columns with a clamp on Name so width restores can be shown. */
export const stateColumns = peopleColumns.map((c) => (c.id === 'name' ? { ...c, minWidth: 80, maxWidth: 300 } : c));

export interface FilterModelHolder { model: Record<string, unknown>; quick: string }

export function createStateGrid(count = 500) {
  return createPeopleGrid(count, { columns: stateColumns });
}

/** A filter bridge backed by a plain object, so the filter slice is real data. */
export function createFilterBridge(holder: FilterModelHolder): FilterBridge {
  return {
    getFilter: () => ({ model: holder.model, ...(holder.quick ? { quickFilterText: holder.quick } : {}) }),
    setFilter: (f) => { holder.model = { ...f.model }; holder.quick = f.quickFilterText ?? ''; },
  };
}

export function createDemoKit(grid: ReturnType<typeof createStateGrid>, holder: FilterModelHolder, extra: StateKitOptions = {}): StateKit {
  return createStateKit(grid, { filter: createFilterBridge(holder), includeQuickFilter: true, ...extra });
}

/** In-memory stand-ins for features the core grid does not own: aggregation names, pivot, pinning and pagination. */
export function createDemoBridges(rowCount = 500) {
  const registered = ['count', 'sum', 'avg'];
  const store = {
    agg: {} as Record<string, string>,
    pivot: { pivotColumns: [] as string[], valueColumns: [] as string[], pivotMode: false },
    pin: { columns: { left: [] as string[], right: [] as string[] }, rows: { top: [] as string[], bottom: [] as string[] } },
    page: { pageIndex: 0, pageSize: 25 },
  };
  const bridges: StateBridges = {
    aggregation: { get: () => store.agg, set: (v) => { store.agg = { ...v }; }, registered: () => registered },
    pivot: { get: () => store.pivot, set: (v) => { store.pivot = { pivotMode: v.pivotMode, pivotColumns: [...v.pivotColumns], valueColumns: [...v.valueColumns] }; } },
    pinning: { get: () => store.pin, set: (v) => { store.pin = { columns: { left: [...v.columns.left], right: [...v.columns.right] }, rows: { top: [...(v.rows?.top ?? [])], bottom: [...(v.rows?.bottom ?? [])] } }; } },
    pagination: { get: () => store.page, set: (v) => { store.page = { ...v }; }, pageCount: (size) => Math.ceil(rowCount / size) },
  };
  return { bridges, store, registered };
}
