/** Public option types of `war-bar-chart`. */
export type WarBarChartAccessor =
  string | number | ((datum: unknown) => unknown);

export interface WarBarChartFilterRule {
  field: string | number;
  op: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains';
  value: unknown;
}

export interface WarBarChartSort {
  /** `value` is the category total; a series label sorts by that series. */
  by: string;
  direction?: 'asc' | 'desc';
}

export interface WarBarChartTopN {
  count: number;
  otherLabel?: string;
  otherAggregate?: 'sum' | 'mean' | 'count';
}

export interface WarBarChartRow {
  category: string;
  datum: unknown;
  values: (number | null)[];
}
