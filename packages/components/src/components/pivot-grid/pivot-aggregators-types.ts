/** Aggregators of the pivot engine. No DOM access: runs under Node.js. */

export interface PivotAggregatorOptions {
  /** Nulls are skipped (default) or counted as zero. */
  readonly ignoreNulls: boolean;
  readonly caseSensitive?: boolean;
  readonly comparer?: (a: unknown, b: unknown) => number;
  readonly medianMode?: 'interpolate' | 'lower' | 'upper';
  readonly skipNulls?: boolean;
  readonly orderDirection?: 'asc' | 'desc';
  readonly zeroWeightResult?: 'empty' | 'zero';
  readonly excludeNegativeWeights?: boolean;
  readonly distinctKey?: (value: unknown) => unknown;
  readonly numericMode?: 'float' | 'compensated' | 'decimal';
  readonly decimalScale?: number;
}


/** What the engine knows about the record being added. */
export interface PivotAddContext {
  readonly index: number;
  readonly order?: unknown;
  readonly weight?: unknown;
}


export interface PivotAggregatorCapabilities {
  /** `remove` undoes `add`; without it cells are rebuilt after updates. */
  readonly remove?: boolean;
  /** `merge` combines two states. */
  readonly merge?: boolean;
}


export interface WarPivotGridAggregator<S = unknown> {
  init(options: PivotAggregatorOptions): S;
  add(
    state: S,
    value: unknown,
    options: PivotAggregatorOptions,
    context?: PivotAddContext,
  ): S;
  remove?(state: S, value: unknown, options: PivotAggregatorOptions): S;
  merge?(a: S, b: S): S;
  result(state: S, options: PivotAggregatorOptions): unknown;
  capabilities?: PivotAggregatorCapabilities;
  /** Label shown in the aggregate picker and cell descriptions. */
  label?: string;
  /** Type of the finalised value; a mismatch is a cell error. */
  valueType?: 'number' | 'string' | 'boolean' | 'date' | 'any';
}
