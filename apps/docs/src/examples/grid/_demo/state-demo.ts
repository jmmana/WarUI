import { createStateKit, type FilterBridge, type StateKit, type StateKitOptions } from '@warlockcode/warui-core';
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
