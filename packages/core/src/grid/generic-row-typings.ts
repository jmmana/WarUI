export interface WarGridTypedColumn<TRow, TValue = unknown> {
  readonly id: string;
  readonly field?: keyof TRow & string;
  readonly valueGetter?: (row: TRow) => TValue;
}

export type WarGridRowKey<TRow> = (row: TRow) => string;

/** Defines a column with the value type inferred from its getter, keeping row typing end to end. */
export function defineGridTypedColumn<TRow, TValue>(
  col: WarGridTypedColumn<TRow, TValue>,
): WarGridTypedColumn<TRow, TValue> {
  return col;
}

/** Reads a column value from a typed row. */
export function readGridTypedValue<TRow, TValue>(
  col: WarGridTypedColumn<TRow, TValue>,
  row: TRow,
): TValue | undefined {
  if (col.valueGetter) return col.valueGetter(row);
  return col.field ? (row[col.field] as unknown as TValue) : undefined;
}
