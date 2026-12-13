import { gridPivotLeafRows, type GridPivotRow } from './pivot-value-zone.js';

export interface GridPivotDrillOptions {
  readonly enabled?: boolean;
  readonly maxRows?: number;
  readonly columns?: readonly string[];
}

export interface GridPivotDrillPayload {
  readonly keyPath: readonly string[];
  readonly valueField: string;
  readonly rowCount: number;
  readonly rows: readonly GridPivotRow[];
  cancelled: boolean;
}

/** Underlying rows of a cell: leaf rows matching all row and column keys, after source filters; grand total returns all rows up to maxRows. */
export function gridPivotCellSourceRows(
  rows: readonly GridPivotRow[],
  cfg: { rowFields: readonly string[]; colFields: readonly string[] },
  rowPath: readonly string[],
  colPath: readonly string[],
  sourceFilter: (row: GridPivotRow) => boolean = () => true,
  opts: GridPivotDrillOptions = {},
): GridPivotRow[] {
  const match = gridPivotLeafRows(
    rows.filter(sourceFilter),
    cfg.rowFields,
    cfg.colFields,
    rowPath,
    colPath,
  );
  return opts.maxRows !== undefined ? match.slice(0, opts.maxRows) : match;
}

/** Drill-down payload; a handler may cancel the default UI. */
export function gridPivotDrillDown(
  rows: readonly GridPivotRow[],
  cfg: { rowFields: readonly string[]; colFields: readonly string[] },
  rowPath: readonly string[],
  colPath: readonly string[],
  valueField: string,
  handler: (payload: GridPivotDrillPayload) => void,
  opts: GridPivotDrillOptions = {},
): { opened: boolean; payload: GridPivotDrillPayload } {
  const source = gridPivotCellSourceRows(
    rows,
    cfg,
    rowPath,
    colPath,
    () => true,
    opts,
  );
  const payload: GridPivotDrillPayload = {
    keyPath: [...rowPath, ...colPath],
    valueField,
    rowCount: source.length,
    rows: source,
    cancelled: false,
  };
  handler(payload);
  return { opened: opts.enabled !== false && !payload.cancelled, payload };
}

/** Closing returns focus to the originating cell. */
export function gridPivotDrillClose(originCell: string): { focus: string } {
  return { focus: originCell };
}
