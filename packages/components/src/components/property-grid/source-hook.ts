/** Where `updateSource` hands the grid its conflicts, once it is used. */
import type { GridContext } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyGrid } from './war-property-grid.js';

interface SourceHook {
  /** The mark of a row in conflict. */
  readonly render: (context: GridContext, row: PropertyRow) => unknown;
  /** Settles the conflicts before a draw. */
  readonly update: () => void;
}

/** Empty until the first `updateSource` of a grid. */
export const sourceHooks = new WeakMap<WarPropertyGrid, SourceHook>();
