/**
 * The work behind `grid.runExport` for the registered formats. Downloaded the
 * first time an export runs, together with the export adapters.
 */
import type { GridApi } from './create-grid.js';
import type { CsvExport, GridExportOptions, GridExportScope } from './csv-export.js';
import type { createGridEvents } from './events.js';
import {
  getExportAdapter,
  getExportAdapters,
  isBuiltinExportAdapter,
  runAdapterExport,
  type ExportAdapter,
} from './export-adapters.js';
import { runExport, type ExportResult, type ExportStartOptions } from './export-output.js';
import { createJsonLinesExport, type JsonExportOptions } from './json-export.js';
import type { XlsxExport, XlsxExportOptions } from './xlsx-export.js';

type Report = (code: string, columnId?: string) => void;

/** What the grid lends to an export run. */
export interface ExportRunGrid<TRow extends object> {
  readonly api: GridApi<TRow>;
  readonly events: ReturnType<typeof createGridEvents>;
  readonly gridLocale: string | undefined;
  readonly getRowId: ((row: TRow, position: number) => unknown) | undefined;
  getRows(scope?: GridExportScope): readonly TRow[];
  buildExport(
    options: GridExportOptions | JsonExportOptions | XlsxExportOptions,
    report?: Report,
  ):
    | { kind: 'xlsx'; file: XlsxExport; rowCount: number }
    | { kind: 'text'; file: CsvExport; rowCount: number };
}

export function runRegisteredExport<TRow extends object>(
  grid: ExportRunGrid<TRow>,
  format: string,
  options: ExportStartOptions,
): Promise<ExportResult> {
  return runExport(
    { events: grid.events },
    {
      format,
      options,
      totalRows: (current) => grid.getRows(current.scope).length,
      produce: (current, warn) => {
        const adapter = getExportAdapter(current.format);
        if (!adapter)
          throw new RangeError(
            `Unknown export format "${current.format}". Registered formats: ${getExportAdapters()
              .map(({ id }) => id)
              .join(', ')}.`,
          );
        if (!isBuiltinExportAdapter(adapter)) return runWithAdapter(grid, adapter, current, warn);
        if (current.format === 'jsonl') return writeJsonLines(grid, current, warn);
        return writeBuiltin(grid, current, warn);
      },
    },
  );
}

function runWithAdapter<TRow extends object>(
  grid: ExportRunGrid<TRow>,
  adapter: ExportAdapter,
  current: ExportStartOptions,
  warn: Report,
) {
  const rows = grid.getRows(current.scope);
  if (current.scope === 'selected' && rows.length === 0) {
    grid.events.emit('export:warning', { code: 'empty-selection' });
    warn('empty-selection');
  }
  return runAdapterExport(
    adapter,
    {
      grid: grid.api,
      rows,
      gridLocale: grid.gridLocale,
      getRowId: (row, position) => grid.getRowId?.(row, position),
      onError: (columnId, error) => grid.events.emit('exportError', { columnId, error }),
      onDuplicate: (columnIds) => {
        grid.events.emit('export:duplicate-columns', { columnIds });
        warn('duplicate-columns');
      },
    },
    current,
    warn,
  );
}

function writeJsonLines<TRow extends object>(
  grid: ExportRunGrid<TRow>,
  current: ExportStartOptions,
  warn: Report,
) {
  const rows = grid.getRows(current.scope);
  const file = createJsonLinesExport(
    grid.api,
    rows,
    current as never,
    (columnId, error) => grid.events.emit('exportError', { columnId, error }),
    (columnId) => {
      grid.events.emit('export:non-finite', { columnId });
      warn('non-finite', columnId);
    },
  );
  return { ...file, rowCount: rows.length };
}

function writeBuiltin<TRow extends object>(
  grid: ExportRunGrid<TRow>,
  current: ExportStartOptions,
  warn: Report,
) {
  const built = grid.buildExport({ ...current, download: false } as never, warn);
  const { fileName } = built.file;
  return built.kind === 'xlsx'
    ? { bytes: built.file.bytes, fileName, rowCount: built.rowCount }
    : { text: built.file.text, fileName, rowCount: built.rowCount };
}
