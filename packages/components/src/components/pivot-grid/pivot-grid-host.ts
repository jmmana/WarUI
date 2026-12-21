import type { WarElement } from '../../base/war-element.js';
import type { WarPivotGrid } from './war-pivot-grid.js';
import type { PivotGridHostState } from './pivot-grid-host-state.js';
import type { PivotGridHostMethods } from './pivot-grid-host-methods.js';

/** Private members of WarPivotGrid that the split files use. */
export interface PivotGridInternals extends PivotGridHostState, PivotGridHostMethods {}

/** WarPivotGrid as the split files see it: its public members plus PivotGridInternals. */
export type PivotGridHost = Pick<WarPivotGrid, keyof WarPivotGrid> & PivotGridInternals;

/** Gives the split files typed access to the element's private members. */
export function getPivotGridHost(element: WarElement): PivotGridHost {
  return element as unknown as PivotGridHost;
}
