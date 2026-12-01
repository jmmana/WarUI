import type { GridApi } from './create-grid.js';
import { renderValue } from './renderer.js';

export type GridExportScope = 'all' | 'filtered' | 'visible' | 'selected';

export interface GridExportOptions {
  readonly format: 'csv';
  readonly fileName?: string;
  readonly includeHeader?: boolean;
  readonly scope?: GridExportScope;
}

export interface CsvExport {
  readonly fileName: string;
  readonly text: string;
}

function quoteCsv(value: unknown): string {
  const text = String(renderValue(value) ?? '');
  return /[",\r\n]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function createCsvExport<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'getColumns' | 'getCellValue'>,
  rows: readonly TRow[],
  options: GridExportOptions,
): CsvExport {
  const columns = grid
    .getColumns()
    .filter((column) => column.exportable !== false);
  const records = rows.map((row) =>
    columns
      .map((column) => quoteCsv(grid.getCellValue(row, column.id)))
      .join(','),
  );
  if (options.includeHeader !== false) {
    records.unshift(
      columns
        .map((column) =>
          quoteCsv(column.exportHeader ?? column.header ?? column.id),
        )
        .join(','),
    );
  }
  const baseName = options.fileName?.trim() || 'export';
  return {
    fileName: /\.csv$/iu.test(baseName) ? baseName : `${baseName}.csv`,
    text: records.join('\r\n'),
  };
}

export function downloadCsv(file: CsvExport): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(
    new Blob([file.text], { type: 'text/csv;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = file.fileName;
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
