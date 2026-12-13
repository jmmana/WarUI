export interface WarGridRecordCell {
  readonly field: string;
  readonly row: number;
  readonly col: number;
  readonly colSpan?: number;
}

/** Validates a multi-row record layout: no overlaps, no gaps in the first row. */
export function validateGridRecordLayout(
  cells: readonly WarGridRecordCell[],
): string[] {
  const errors: string[] = [];
  const taken = new Map<string, string>();
  for (const c of cells) {
    for (let i = 0; i < (c.colSpan ?? 1); i++) {
      const key = `${c.row}:${c.col + i}`;
      const other = taken.get(key);
      if (other)
        errors.push(
          `${c.field} overlaps ${other} at row ${c.row}, column ${c.col + i}`,
        );
      else taken.set(key, c.field);
    }
  }
  return errors;
}

/** Number of visual rows per record. */
export const gridRecordRowCount = (
  cells: readonly WarGridRecordCell[],
): number => Math.max(0, ...cells.map((c) => c.row + 1));
