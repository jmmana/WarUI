export interface TableStyle {
  readonly id: string;
  readonly family: 'light' | 'medium' | 'dark';
}

export const tableStyleCatalog: readonly TableStyle[] = [
  ...(['light', 'medium', 'dark'] as const).flatMap((family) =>
    [1, 2, 3, 4].map((n) => ({ id: `${family}-${n}`, family })),
  ),
];

export interface TableObjectOptions {
  readonly name: string;
  readonly columns: readonly string[];
  readonly rows?: readonly Record<string, unknown>[];
  readonly style?: string;
  readonly totalRow?: boolean;
  readonly bandedRows?: boolean;
  readonly bandedColumns?: boolean;
  /** Row index of the first data row in the grid, used for growth detection. */
  readonly firstRow?: number;
}

export interface TableObject {
  readonly name: string;
  readonly columns: readonly string[];
  readonly style: string;
  rows(): readonly Record<string, unknown>[];
  appendRow(row: Record<string, unknown>): void;
  /** Absorbs the row directly below the table. Returns false for any other row index. */
  growWith(rowIndex: number, row: Record<string, unknown>): boolean;
  /** Band index 0 or 1 for the data row, or undefined when banding is off. */
  rowBand(dataIndex: number): 0 | 1 | undefined;
  columnBand(columnIndex: number): 0 | 1 | undefined;
  /** Sum of a numeric column, shown in the total row. */
  total(column: string): number | undefined;
  hasTotalRow(): boolean;
}

export function createTableObject(options: TableObjectOptions): TableObject {
  const requested = options.style;
  const style =
    requested && tableStyleCatalog.some((s) => s.id === requested)
      ? requested
      : 'medium-1';
  const data: Record<string, unknown>[] = (options.rows ?? []).map((r) => ({
    ...r,
  }));
  const first = options.firstRow ?? 0;
  return {
    name: options.name,
    columns: options.columns,
    style,
    rows: () => data,
    appendRow: (row) => void data.push({ ...row }),
    growWith(rowIndex, row) {
      if (rowIndex !== first + data.length) return false;
      data.push({ ...row });
      return true;
    },
    rowBand: (i) => (options.bandedRows ? ((i % 2) as 0 | 1) : undefined),
    columnBand: (i) => (options.bandedColumns ? ((i % 2) as 0 | 1) : undefined),
    total(column) {
      if (!options.totalRow || !options.columns.includes(column))
        return undefined;
      return data.reduce(
        (sum, r) => sum + (typeof r[column] === 'number' ? r[column] : 0),
        0,
      );
    },
    hasTotalRow: () => !!options.totalRow,
  };
}

/** Name[Column] gives the column values, Name[#Headers] the header names. */
export function resolveStructuredReference(
  reference: string,
  tables: readonly TableObject[],
): unknown[] | undefined {
  const m = /^([A-Za-z_][\w.]*)\[(#Headers|[^\]]+)\]$/.exec(reference.trim());
  if (!m) return undefined;
  const table = tables.find((t) => t.name === m[1]);
  if (!table) return undefined;
  if (m[2] === '#Headers') return [...table.columns];
  if (!table.columns.includes(m[2]!)) return undefined;
  return table.rows().map((r) => r[m[2]!]);
}
