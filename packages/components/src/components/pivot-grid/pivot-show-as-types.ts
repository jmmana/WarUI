import type { PivotAxisNode } from './pivot-engine.js';

export type PivotShowAsMode =
  | 'none'
  | 'percentOfGrandTotal'
  | 'percentOfRowTotal'
  | 'percentOfColumnTotal'
  | 'percentOfParentRowTotal'
  | 'percentOfParentColumnTotal'
  | 'percentOfParentTotal'
  | 'differenceFrom'
  | 'percentDifferenceFrom'
  | 'runningTotal'
  | 'percentRunningTotal'
  | 'rankAscending'
  | 'rankDescending'
  | 'index';


export interface WarPivotGridShowValuesAs {
  mode: PivotShowAsMode;
  baseField?: string;
  /** A member key, `(previous)` or `(next)`. */
  baseItem?: string;
  missingBase?: 'empty' | 'zero';
  resetOnParent?: boolean;
  /** Running totals: `carry` shows the carried total on empty cells. */
  emptyCells?: 'carry' | 'empty';
  tieMethod?: 'competition' | 'dense' | 'ordinal';
  format?: { decimals?: number };
  highlightThreshold?: number;
}


export interface PivotShowAsInput {
  rowTree: PivotAxisNode;
  colTree: PivotAxisNode;
  /** Raw aggregates by cell key (`rowKey\u0001colKey`). */
  raw: ReadonlyMap<string, unknown>;
  config: WarPivotGridShowValuesAs;
  /** Whether the aggregate is additive (needed by `index`). */
  additive: boolean;
}


export interface PivotShowAsOutput {
  values: Map<string, number | undefined>;
  diagnostics: string[];
}
