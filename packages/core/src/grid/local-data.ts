import { isDevelopment } from '../listbox/dev.js';
import { createGrid, GridConfigError, type GridApi } from './create-grid.js';

/** A column bound to a top-level key of a row object. */
export interface LocalColumnDef {
  /** Key looked up on each row. May contain spaces or unicode characters. */
  readonly field: string;
  readonly headerName?: string;
  /** Column identifier. Defaults to the field. */
  readonly colId?: string;
}

export type LocalRowData<TRow extends object> =
  readonly (TRow | null | undefined)[] | null | undefined;

export interface LocalGridOptions<TRow extends object> {
  readonly rowData?: LocalRowData<TRow>;
  readonly columnDefs: readonly LocalColumnDef[];
  readonly onGridReady?: (event: { readonly api: LocalGrid<TRow> }) => void;
  readonly onWarning?: (message: string) => void;
  readonly development?: boolean;
}

export interface LocalGrid<TRow extends object> {
  /** The underlying headless grid. */
  readonly grid: GridApi<TRow>;
  getDisplayedRowCount(): number;
  getHeaderName(columnId: string): string;
  getCellText(row: TRow, columnId: string): string;
  setRowData(rowData: LocalRowData<TRow>): void;
  dispose(): void;
}

/**
 * Converts a cell value to display text. Missing values are empty, primitives
 * use String, and objects fall back to JSON.
 */
export function formatCellText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return String(value);
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value) ?? '';
    } catch {
      return '[object]';
    }
  }
  return '';
}

/**
 * Treats null or undefined as an empty array and skips null elements,
 * reporting each skip through `warn`.
 */
export function normalizeRowData<TRow extends object>(
  rowData: LocalRowData<TRow>,
  warn?: (message: string) => void,
): TRow[] {
  if (rowData === null || rowData === undefined) return [];
  if (!Array.isArray(rowData))
    throw new GridConfigError('rowData', 'expected an array');
  const rows: TRow[] = [];
  const items: readonly (TRow | null | undefined)[] = rowData;
  items.forEach((row, index) => {
    if (row === null || row === undefined) {
      warn?.(`rowData[${index}]: skipped a null element`);
      return;
    }
    rows.push(row);
  });
  return rows;
}

/** Binds a plain in-memory array of row objects to a headless grid. */
export function createLocalGrid<TRow extends object>(
  options: LocalGridOptions<TRow>,
): LocalGrid<TRow> {
  const development = options.development ?? isDevelopment();
  const log = options.onWarning ?? ((message: string) => console.warn(message));
  const warn = development ? log : undefined;
  const headers = new Map<string, string>();
  const columns = options.columnDefs.map((def) => {
    const id = def.colId ?? def.field;
    headers.set(id, def.headerName ?? def.field);
    return {
      id,
      valueGetter: (row: TRow) => (row as Record<string, unknown>)[def.field],
    };
  });
  const grid = createGrid<TRow>({
    rows: normalizeRowData(options.rowData, warn),
    columns,
    getRowId: (_row, index) => index,
    batching: 'sync',
    development,
    onWarning: log,
  });
  const local: LocalGrid<TRow> = {
    grid,
    getDisplayedRowCount: () => grid.getRowCount(),
    getHeaderName: (id) => headers.get(id) ?? id,
    getCellText: (row, id) => formatCellText(grid.getCellValue(row, id)),
    setRowData: (next) => grid.setRows(normalizeRowData(next, warn)),
    dispose: () => grid.dispose(),
  };
  options.onGridReady?.({ api: local });
  return local;
}
