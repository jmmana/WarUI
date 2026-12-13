export interface WarGridFormulaCell {
  readonly formula?: string;
  readonly value: unknown;
}

/** Display value: the formula text when showFormulas is on, otherwise the computed value. */
export function formulaDisplay(
  cell: WarGridFormulaCell,
  showFormulas: boolean,
): string {
  return showFormulas && cell.formula ? cell.formula : String(cell.value);
}

/** Sorting and filtering always use computed values, never formula text. */
export function sortByComputedValue<
  T extends Record<string, WarGridFormulaCell>,
>(rows: readonly T[], field: string, dir: 1 | -1 = 1): T[] {
  return [...rows].sort((a, b) => {
    const x = a[field]?.value as number | string;
    const y = b[field]?.value as number | string;
    return (x < y ? -1 : x > y ? 1 : 0) * dir;
  });
}

/** Sums computed numeric values of a column for aggregation. */
export function aggregateComputed(
  rows: readonly Record<string, WarGridFormulaCell>[],
  field: string,
): number {
  return rows.reduce((a, r) => a + (Number(r[field]?.value) || 0), 0);
}
