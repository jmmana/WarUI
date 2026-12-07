import type { GridApi } from './create-grid.js';

export interface GridRegistry {
  /** Registers a grid. Without an explicit gridId a distinct `grid-N` id is generated. */
  register<TRow extends object>(grid: GridApi<TRow>, options?: { readonly gridId?: string }): string;
  get(gridId: string): GridApi<object> | undefined;
  list(): readonly string[];
  /** Disposes one grid and forgets it. Other grids are untouched. */
  destroy(gridId: string): boolean;
  /** DOM ids are unique across instances: `${gridId}-${local}`. */
  uniqueDomId(gridId: string, local: string): string;
}

/** Page-level instance registry for several independent grids. */
export function createGridRegistry(): GridRegistry {
  const grids = new Map<string, GridApi<object>>();
  let counter = 0;
  return {
    register(grid, options = {}) {
      let id = options.gridId;
      if (id === undefined) {
        do id = `grid-${++counter}`;
        while (grids.has(id));
      } else if (grids.has(id)) throw new RangeError(`gridId "${id}" is already registered`);
      grids.set(id, grid as unknown as GridApi<object>);
      grid.onDispose(() => { if (grids.get(id) === (grid as unknown)) grids.delete(id); });
      return id;
    },
    get: (id) => grids.get(id),
    list: () => [...grids.keys()],
    destroy(id) {
      const g = grids.get(id);
      if (!g) return false;
      g.dispose();
      grids.delete(id);
      return true;
    },
    uniqueDomId: (gridId, local) => `${gridId}-${local.replace(/[^A-Za-z0-9_-]/g, '-')}`,
  };
}
