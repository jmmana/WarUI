import {
  GridConfigError,
  type ColumnDef,
  type GridApi,
} from './create-grid.js';

export type ArrayLayout = 'rows' | 'columns';

/** A row of the grid built from a matrix. `__key` is the stable row key. */
export interface MatrixRow {
  readonly __key: string;
  readonly [columnKey: string]: unknown;
}

export interface MatrixValidationError {
  readonly code:
    'ragged' | 'duplicate-column-key' | 'column-count' | 'not-array';
  readonly message: string;
  /** Index of the offending row (or column array), when it applies. */
  readonly index?: number;
}

export interface MatrixSourceOptions {
  /** The backing array. It is read and written in place, never transposed. */
  readonly data: unknown[][];
  /** 'rows' (default): one array per row. 'columns': one array per column. */
  readonly arrayLayout?: ArrayLayout;
  readonly columnKeys: readonly string[];
  /** Header text per column key. Falls back to the key. */
  readonly headings?: Readonly<Record<string, string>>;
}

export interface MatrixSource {
  readonly arrayLayout: ArrayLayout;
  readonly columnKeys: readonly string[];
  readonly rowCount: number;
  readonly columnCount: number;
  getRowKey(rowIndex: number): string;
  getCellValue(rowIndex: number, columnIndex: number): unknown;
  /** Writes into the backing array at the index the layout dictates. */
  setCellValue(rowIndex: number, columnIndex: number, value: unknown): void;
  /** Appends one observation (a row of values) to the backing array. */
  appendRow(values: readonly unknown[]): void;
  toRows(): MatrixRow[];
  toColumns(): ColumnDef<MatrixRow>[];
}

export type MatrixSourceResult =
  | {
      readonly ok: true;
      readonly source: MatrixSource;
      readonly errors: readonly [];
    }
  | { readonly ok: false; readonly errors: readonly MatrixValidationError[] };

/** Checks shape without building anything. Ragged and duplicate keys are errors. */
export function validateMatrix(
  data: unknown,
  columnKeys: readonly string[],
  arrayLayout: ArrayLayout = 'rows',
): MatrixValidationError[] {
  const errors: MatrixValidationError[] = [];
  if (!Array.isArray(data)) {
    return [{ code: 'not-array', message: 'data must be an array of arrays' }];
  }
  const seen = new Set<string>();
  for (const key of columnKeys) {
    if (seen.has(key))
      errors.push({
        code: 'duplicate-column-key',
        message: `duplicate column key "${key}"`,
      });
    seen.add(key);
  }
  data.forEach((entry, index) => {
    if (!Array.isArray(entry))
      errors.push({
        code: 'not-array',
        message: `entry ${index} is not an array`,
        index,
      });
  });
  if (errors.length > 0) return errors;
  const lists = data as unknown[][];
  if (arrayLayout === 'columns') {
    if (lists.length !== columnKeys.length)
      errors.push({
        code: 'column-count',
        message: `expected ${columnKeys.length} column arrays, got ${lists.length}`,
      });
    const length = lists[0]?.length ?? 0;
    lists.forEach((list, index) => {
      if (list.length !== length)
        errors.push({
          code: 'ragged',
          message: `column array ${index} has ${list.length} values, expected ${length}`,
          index,
        });
    });
  } else {
    lists.forEach((list, index) => {
      if (list.length !== columnKeys.length)
        errors.push({
          code: 'ragged',
          message: `row ${index} has ${list.length} values, expected ${columnKeys.length}`,
          index,
        });
    });
  }
  return errors;
}

/**
 * Indexed source over a matrix. `arrayLayout: 'rows'` reads `data[row][col]`,
 * `'columns'` reads `data[col][row]`. The same logical cell matrix results
 * for equivalent input, and edits go to the original backing array.
 */
export function createMatrixSource(
  options: MatrixSourceOptions,
): MatrixSourceResult {
  const layout: ArrayLayout = options.arrayLayout ?? 'rows';
  const errors = validateMatrix(options.data, options.columnKeys, layout);
  if (errors.length > 0) return { ok: false, errors };
  const data = options.data;
  const keys = [...options.columnKeys];
  const rowCount = () =>
    layout === 'rows' ? data.length : (data[0]?.length ?? 0);
  const check = (r: number, c: number) => {
    if (!Number.isInteger(r) || r < 0 || r >= rowCount())
      throw new GridConfigError('rowIndex', `out of range: ${r}`);
    if (!Number.isInteger(c) || c < 0 || c >= keys.length)
      throw new GridConfigError('columnIndex', `out of range: ${c}`);
  };
  const source: MatrixSource = {
    arrayLayout: layout,
    columnKeys: keys,
    get rowCount() {
      return rowCount();
    },
    columnCount: keys.length,
    getRowKey: (r) => `r${r}`,
    getCellValue(r, c) {
      check(r, c);
      return layout === 'rows' ? data[r]![c] : data[c]![r];
    },
    setCellValue(r, c, value) {
      check(r, c);
      if (layout === 'rows') data[r]![c] = value;
      else data[c]![r] = value;
    },
    appendRow(values) {
      if (values.length !== keys.length)
        throw new GridConfigError(
          'values',
          `expected ${keys.length} values, got ${values.length}`,
        );
      if (layout === 'rows') data.push([...values]);
      else values.forEach((v, c) => data[c]!.push(v));
    },
    toRows() {
      const out: MatrixRow[] = [];
      for (let r = 0; r < rowCount(); r += 1) {
        const row: Record<string, unknown> = { __key: `r${r}` };
        keys.forEach((key, c) => {
          row[key] = layout === 'rows' ? data[r]![c] : data[c]![r];
        });
        out.push(row as MatrixRow);
      }
      return out;
    },
    toColumns() {
      return keys.map((key) => ({
        id: key,
        header: options.headings?.[key] ?? key,
        field: key,
      }));
    },
  };
  return { ok: true, source, errors: [] };
}

/** Loads a matrix source into a grid. Returns a `refresh()` to re-read edits. */
export function bindMatrix(
  grid: GridApi<MatrixRow>,
  source: MatrixSource,
): { refresh(): void } {
  const refresh = () => grid.setRows(source.toRows());
  refresh();
  return { refresh };
}
