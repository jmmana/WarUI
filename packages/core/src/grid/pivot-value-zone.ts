/** Stable string key for a cell value; objects become empty. */
export function gridPivotKeyOf(v: unknown): string {
  return typeof v === 'string' ||
    typeof v === 'number' ||
    typeof v === 'boolean'
    ? String(v)
    : '';
}

export type GridPivotAggFn =
  'sum' | 'avg' | 'min' | 'max' | 'count' | 'countDistinct' | 'first' | 'last';
export type GridPivotRow = Readonly<Record<string, unknown>>;

export interface GridPivotValueDef {
  readonly field: string;
  readonly aggFunc: string;
  readonly label?: string;
  readonly valueFormatter?: (value: number) => string;
}

export interface GridPivotAggContext {
  readonly rowPath: readonly string[];
  readonly colPath: readonly string[];
  readonly field: string;
}

export type GridPivotCustomAgg = (
  values: readonly number[],
  ctx: GridPivotAggContext,
) => number;

const gridPivotCustomAggs = new Map<string, GridPivotCustomAgg>();

export function gridRegisterPivotAggFunc(
  name: string,
  fn: GridPivotCustomAgg,
): void {
  gridPivotCustomAggs.set(name, fn);
}

/** Aggregates leaf values; custom functions receive the leaf values and the group context. */
export function gridPivotAggregate(
  values: readonly number[],
  aggFunc: string,
  ctx: GridPivotAggContext,
): number {
  const custom = gridPivotCustomAggs.get(aggFunc);
  if (custom) return custom(values, ctx);
  if (aggFunc === 'count') return values.length;
  if (aggFunc === 'countDistinct') return new Set(values).size;
  if (values.length === 0) return 0;
  if (aggFunc === 'sum') return values.reduce((a, b) => a + b, 0);
  if (aggFunc === 'avg')
    return values.reduce((a, b) => a + b, 0) / values.length;
  if (aggFunc === 'min') return Math.min(...values);
  if (aggFunc === 'max') return Math.max(...values);
  if (aggFunc === 'first') return values[0] ?? 0;
  if (aggFunc === 'last') return values[values.length - 1] ?? 0;
  throw new Error(`Unknown aggFunc ${aggFunc}`);
}

/** Leaf rows matching every row and column key of a cell (prefix paths). */
export function gridPivotLeafRows(
  rows: readonly GridPivotRow[],
  rowFields: readonly string[],
  colFields: readonly string[],
  rowPath: readonly string[],
  colPath: readonly string[],
): GridPivotRow[] {
  return rows.filter(
    (r) =>
      rowPath.every((k, i) => gridPivotKeyOf(r[rowFields[i] ?? '']) === k) &&
      colPath.every((k, i) => gridPivotKeyOf(r[colFields[i] ?? '']) === k),
  );
}

/** Cell raw value computed from the underlying leaf rows (average is never an average of averages). */
export function gridPivotCellValue(
  rows: readonly GridPivotRow[],
  cfg: { rowFields: readonly string[]; colFields: readonly string[] },
  value: GridPivotValueDef,
  rowPath: readonly string[],
  colPath: readonly string[],
): number {
  const leaves = gridPivotLeafRows(
    rows,
    cfg.rowFields,
    cfg.colFields,
    rowPath,
    colPath,
  );
  const nums = leaves
    .map((r) => r[value.field])
    .filter((v): v is number => typeof v === 'number');
  return gridPivotAggregate(nums, value.aggFunc, {
    rowPath,
    colPath,
    field: value.field,
  });
}

/** Duplicate field+function pairs are allowed only with distinct labels. */
export function gridValidatePivotValues(
  values: readonly GridPivotValueDef[],
): string[] {
  const seen = new Set<string>();
  const errors: string[] = [];
  for (const v of values) {
    const key = `${v.field}|${String(v.aggFunc)}|${v.label ?? ''}`;
    if (seen.has(key))
      errors.push(
        `Duplicate value ${v.field}/${String(v.aggFunc)} needs a distinct label`,
      );
    seen.add(key);
  }
  return errors;
}

/** valueFormatter changes display only. */
export function gridPivotDisplay(
  raw: number,
  value: GridPivotValueDef,
): string {
  return value.valueFormatter ? value.valueFormatter(raw) : String(raw);
}
