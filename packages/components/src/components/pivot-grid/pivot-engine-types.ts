import type { WarPivotGridNullHandling } from './pivot-values.js';
import type { WarPivotGridShowValuesAs } from './pivot-show-as.js';
import type { WarPivotGridNumberFormat, WarPivotGridEmptyDisplay } from './pivot-format.js';
import type { WarPivotGridRecord, WarPivotGridField, WarPivotGridHierarchy, WarPivotGridInferOptions } from './pivot-schema.js';
import type { PivotExprLimits } from './pivot-expression.js';
import { PivotAggregatorRegistry } from './pivot-aggregators.js';

export const PIVOT_RESULT_VERSION = 1;


export interface WarPivotGridValue {
  field: string;
  /** Unique id; defaults to the field (a second use gets `field#2`). */
  id?: string;
  aggregate?: string;
  caption?: string;
  ignoreNulls?: boolean;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
  skipNulls?: boolean;
  caseSensitive?: boolean;
  medianMode?: 'interpolate' | 'lower' | 'upper';
  comparer?: (a: unknown, b: unknown) => number;
  distinctKey?: (value: unknown) => unknown;
  weightField?: string;
  zeroWeightResult?: 'empty' | 'zero';
  excludeNegativeWeights?: boolean;
  numericMode?: 'float' | 'compensated' | 'decimal';
  decimalScale?: number;
  nullHandling?: WarPivotGridNullHandling;
  totalMode?: 'recompute' | 'rollup' | 'none';
  grandTotalMode?: 'recompute' | 'rollup' | 'none';
  rollupAggregate?: string;
  totalCaption?: string;
  showValuesAs?: WarPivotGridShowValuesAs;
  /** Measure scope expression, e.g. `Sum(Margin) / Sum(Revenue)`. */
  expression?: string;
  /** Intl driven display format. */
  format?: WarPivotGridNumberFormat;
  /** Format of subtotal cells; the field format when unset. */
  totalFormat?: WarPivotGridNumberFormat;
  /** Format of grand total cells; the total format when unset. */
  grandTotalFormat?: WarPivotGridNumberFormat;
  emptyCellDisplay?: WarPivotGridEmptyDisplay;
}


export interface WarPivotGridCalculatedItem {
  field: string;
  name: string;
  expression: string;
  position?: 'first' | 'last' | `after:${string}`;
  includeInTotals?: boolean;
  hideSourceMembers?: boolean;
}


export interface WarPivotGridMemberFilter {
  include?: readonly unknown[];
  exclude?: readonly unknown[];
}


/** What a record filter sees of one record. */
export interface WarPivotGridRecordContext {
  record: WarPivotGridRecord;
  /** The member key of a field for this record. */
  key(field: string): string;
  /** The member label of a field for this record. */
  label(field: string): string;
  /** The normalised value of a field. */
  value(field: string): unknown;
}


export interface WarPivotGridLayout {
  /** Extra record level predicate, applied with the member filters. */
  recordFilter?: (context: WarPivotGridRecordContext) => boolean;
  rows: readonly string[];
  columns: readonly string[];
  values: readonly WarPivotGridValue[];
  filters?: Readonly<Record<string, WarPivotGridMemberFilter>>;
  nullHandling?: WarPivotGridNullHandling;
  numericMode?: 'float' | 'compensated' | 'decimal';
  decimalScale?: number;
  calculatedItems?: readonly WarPivotGridCalculatedItem[];
  expressionLimits?: PivotExprLimits;
}


export interface WarPivotGridBlankMember {
  caption?: string;
  position?: 'first' | 'last';
  /** Hide the blank member; its records still count in totals. */
  hidden?: boolean;
  /** `exclude` drops records with a blank axis value from everything. */
  policy?: 'include' | 'exclude';
}


export interface PivotEngineConfig {
  fields?: readonly WarPivotGridField[];
  hierarchies?: readonly WarPivotGridHierarchy[];
  inferTypes?: boolean | WarPivotGridInferOptions;
  blankMember?: WarPivotGridBlankMember;
  treatEmptyStringAsNull?: boolean;
  invalidValuePolicy?: 'null' | 'exclude' | 'keep';
  recordKey?: string;
  recalcStrategy?: 'incremental' | 'full';
  instrumentation?: { enabled?: boolean };
  sortLocale?: string;
  aggregationCache?: boolean;
  /** Locale of date member labels. */
  locale?: string;
  layout?: WarPivotGridLayout;
  registry?: PivotAggregatorRegistry;
}


export interface PivotAxisNode {
  key: string;
  label: string;
  /** Member keys from the top level down to this member. */
  path: string[];
  depth: number;
  /** Field (or level) this member belongs to. */
  level: string;
  blank?: boolean;
  children: PivotAxisNode[];
  /** A calculated item. */
  calculated?: boolean;
}


export interface WarPivotGridResult {
  schemaVersion: number;
  rowTree: PivotAxisNode;
  colTree: PivotAxisNode;
  values: {
    field: string;
    id: string;
    aggregate: string;
    caption: string;
    totalCaption?: string;
    weightField?: string;
    showValuesAs?: string;
  }[];
  /** `cells[rowPathKey + '\u0001' + colPathKey][valueIndex]`, as displayed. */
  cells: Record<string, unknown[]>;
  /** Aggregates before show values as; only present when a field uses it. */
  raw?: Record<string, unknown[]>;
  /** Cell states other than a value: `error` (with record indices) or `unsupported`. */
  errors?: Record<string, Record<number, { kind: string; records: number[] }>>;
  /** Cells whose total mode is `none`. */
  blankedTotals?: string[];
  diagnostics?: string[];
  recordCount: number;
  /** Cell keys whose totals ignore the axis filters (totalsMode `all`). */
  allTotals?: string[];
}


export interface WarPivotGridChanges {
  add?: readonly WarPivotGridRecord[];
  update?: readonly WarPivotGridRecord[];
  remove?: readonly unknown[];
}


export interface WarPivotGridChangeResult {
  applied: boolean;
  issues: string[];
  affectedCells: number;
  durationMs: number;
  strategy: 'incremental' | 'full';
}


export interface WarPivotGridPerformanceReport {
  stages: Record<string, number>;
  records: number;
  cache: { hits: number; misses: number };
  computes: number;
}


export interface WarPivotGridCellRecordsOptions {
  fields?: readonly string[];
  skip?: number;
  take?: number;
}
