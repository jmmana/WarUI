/** Where `updateSource` hands the grid its conflict rows, once it is used. */
import type { GridContext } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Render = (context: GridContext, row: PropertyRow) => unknown;

/** Empty until the first `updateSource` of a grid. */
export const sourceRenders = new WeakMap<WarPropertyGrid, Render>();
