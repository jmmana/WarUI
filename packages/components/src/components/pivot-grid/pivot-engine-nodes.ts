import type { WarPivotGridAggregator, PivotAggregatorOptions } from './pivot-aggregators.js';
import type { WarPivotGridNullHandling } from './pivot-values.js';
import type { PivotExprNode } from './pivot-expression.js';
import type { WarPivotGridValue, WarPivotGridCalculatedItem, WarPivotGridResult, PivotAxisNode } from './pivot-engine-types.js';

export type Handler = (detail: unknown) => void;

export interface Member {
  key: string;
  label: string;
  sort: unknown;
  raw: unknown;
  blank: boolean;
  level: string;
}

export interface LiveNode {
  id: number;
  member: Member;
  pk: string;
  depth: number;
  parent: LiveNode | undefined;
  children: Map<string, LiveNode>;
  count: number;
}

export interface Cell {
  recs: Set<number>;
  states: unknown[];
  rn: LiveNode;
  cn: LiveNode;
}

export interface ValueDef {
  field: string;
  id: string;
  aggregate: string;
  caption: string;
  agg: WarPivotGridAggregator;
  opts: PivotAggregatorOptions;
  cfg: WarPivotGridValue;
  nh: WarPivotGridNullHandling | undefined;
  numericAgg: boolean;
  ast?: PivotExprNode;
}

export interface Placement {
  rows: LiveNode[];
  cols: LiveNode[];
}

export interface Axis {
  roots: string[];
  /** Resolves one record to its members, top level first. */
  path(index: number): Member[] | 'drop';
}

/** What the calculated-item evaluation shares across parents and cells. */
export interface CalcItemContext {
  item: WarPivotGridCalculatedItem;
  ast: PivotExprNode;
  onRows: boolean;
  other: PivotAxisNode[];
  eff: Map<string, unknown[]>;
  defs: ValueDef[];
  errors: NonNullable<WarPivotGridResult['errors']>;
  diagnostics: string[];
}

/** Aggregates a calculated item cannot be computed for. */
export const NON_ADDITIVE_AGGREGATES: ReadonlySet<string> = new Set([
  'distinctCount',
  'median',
  'variance',
  'stdev',
  'varp',
  'stdevp',
]);
