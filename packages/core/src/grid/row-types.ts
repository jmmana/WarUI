export interface RowType {
  readonly id: string;
  readonly fullWidth?: boolean;
  readonly selectable?: boolean;
  readonly exportable?: boolean;
  readonly rowHeight?: number;
  /** Sorting keeps this row attached to the row it follows. */
  readonly anchored?: boolean;
}

export interface TypedRow {
  readonly id: string;
  readonly type?: string;
  readonly anchorId?: string;
}

const DEFAULT_TYPE: RowType = {
  id: 'data',
  selectable: true,
  exportable: true,
};

export interface RowTypeRegistry<T extends TypedRow> {
  registerRowType(type: RowType): void;
  /** Evaluated for each row. An unknown type falls back to a data row and warns once. */
  resolve(row: T): RowType;
  selectable(rows: readonly T[]): T[];
  exportable(rows: readonly T[]): T[];
  /** Select All and Shift+click ranges skip rows that are not selectable. */
  range(rows: readonly T[], from: number, to: number): T[];
  /** Sort data rows and keep anchored rows right after their anchor. */
  sort(rows: readonly T[], compare: (a: T, b: T) => number): T[];
  heightOf(row: T, defaultHeight: number): number;
}

export function createRowTypes<T extends TypedRow>(
  options: {
    rowTypeResolver?: (row: T) => string | undefined;
    onWarn?: (message: string) => void;
  } = {},
): RowTypeRegistry<T> {
  const types = new Map<string, RowType>([['data', DEFAULT_TYPE]]);
  const warned = new Set<string>();
  const resolve = (row: T): RowType => {
    const name = options.rowTypeResolver?.(row) ?? row.type ?? 'data';
    const found = types.get(name);
    if (found) return found;
    if (!warned.has(name)) {
      warned.add(name);
      options.onWarn?.(`Unknown row type "${name}"; treated as a data row.`);
    }
    return DEFAULT_TYPE;
  };
  return {
    registerRowType: (t) =>
      void types.set(t.id, { selectable: true, exportable: true, ...t }),
    resolve,
    selectable: (rows) => rows.filter((r) => resolve(r).selectable !== false),
    exportable: (rows) => rows.filter((r) => resolve(r).exportable !== false),
    range(rows, from, to) {
      const [a, b] = from < to ? [from, to] : [to, from];
      return rows
        .slice(a, b + 1)
        .filter((r) => resolve(r).selectable !== false);
    },
    sort(rows, compare) {
      const anchored = rows.filter(
        (r) => resolve(r).anchored && r.anchorId !== undefined,
      );
      const free = rows.filter((r) => !anchored.includes(r)).sort(compare);
      return free.flatMap((r) => [
        r,
        ...anchored.filter((x) => x.anchorId === r.id),
      ]);
    },
    heightOf: (row, d) => resolve(row).rowHeight ?? d,
  };
}
