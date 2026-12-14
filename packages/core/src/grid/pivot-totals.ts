import {
  gridPivotCellValue,
  type GridPivotRow,
  type GridPivotValueDef,
  gridPivotKeyOf,
} from './pivot-value-zone.js';

export interface GridPivotTotalsOptions {
  readonly grandRow?: boolean;
  readonly grandColumn?: boolean;
  readonly rowSubtotals?: boolean;
  readonly position?: 'top' | 'bottom';
  readonly label?: string;
}

export interface GridPivotTotalRow {
  readonly rowType: 'data' | 'subtotal' | 'total';
  readonly path: readonly string[];
  readonly label: string;
  readonly value: number;
  readonly className: string;
}

/** Rows with subtotals for non-leaf levels and a grand total; the position moves them without changing values. */
export function gridPivotWithTotals(
  rows: readonly GridPivotRow[],
  rowFields: readonly string[],
  value: GridPivotValueDef,
  opts: GridPivotTotalsOptions = {},
): GridPivotTotalRow[] {
  const cfg = { rowFields, colFields: [] as string[] };
  const label = opts.label ?? 'Total';
  const out: GridPivotTotalRow[] = [];
  const walk = (
    subset: readonly GridPivotRow[],
    depth: number,
    path: string[],
  ): void => {
    const field = rowFields[depth];
    if (field === undefined) return;
    const keys = [...new Set(subset.map((r) => gridPivotKeyOf(r[field])))];
    for (const k of keys) {
      const p = [...path, k];
      const leafLevel = depth === rowFields.length - 1;
      const val = gridPivotCellValue(rows, cfg, value, p, []);
      if (leafLevel)
        out.push({
          rowType: 'data',
          path: p,
          label: k,
          value: val,
          className: '',
        });
      else {
        const child: GridPivotTotalRow[] = [];
        const before = out.length;
        walk(
          subset.filter((r) => gridPivotKeyOf(r[field]) === k),
          depth + 1,
          p,
        );
        child.push(...out.splice(before));
        const sub: GridPivotTotalRow = {
          rowType: 'subtotal',
          path: p,
          label: `${k} ${label}`,
          value: val,
          className: 'pivot-subtotal',
        };
        out.push(
          ...(opts.rowSubtotals === false
            ? child
            : opts.position === 'top'
              ? [sub, ...child]
              : [...child, sub]),
        );
      }
    }
  };
  walk(rows, 0, []);
  if (opts.grandRow !== false) {
    const grand: GridPivotTotalRow = {
      rowType: 'total',
      path: [],
      label,
      value: gridPivotCellValue(rows, cfg, value, [], []),
      className: 'pivot-total',
    };
    if (opts.position === 'top') out.unshift(grand);
    else out.push(grand);
  }
  return out;
}
