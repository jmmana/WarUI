export interface GridPivotExportOptions {
  readonly format: 'csv' | 'xlsx';
  readonly valueMode?: 'formatted' | 'raw';
  readonly includeTotals?: boolean;
  readonly headerFlattenSeparator?: string;
}

export interface GridPivotExportRow {
  readonly label: string;
  readonly total?: boolean;
  readonly cells: readonly number[];
}

/** RFC 4180 field quoting. */
export function gridCsvField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Flattens a multi-level header path with the configured separator. */
export function gridFlattenHeader(
  path: readonly string[],
  separator = ' / ',
): string {
  return path.join(separator);
}

/** Exports totals equal to on-screen totals; raw mode exports unformatted numbers, formatted uses the formatter. Runs fully client-side. */
export function gridExportPivotCsv(
  headers: readonly (readonly string[])[],
  rows: readonly GridPivotExportRow[],
  opts: GridPivotExportOptions,
  formatter: (n: number) => string = (n) => n.toFixed(2),
): string {
  const sep = opts.headerFlattenSeparator ?? ' / ';
  const head = ['', ...headers.map((h) => gridFlattenHeader(h, sep))]
    .map(gridCsvField)
    .join(',');
  const body = rows
    .filter((r) => !r.total || opts.includeTotals !== false)
    .map((r) =>
      [
        r.label,
        ...r.cells.map((c) =>
          opts.valueMode === 'raw' ? String(c) : formatter(c),
        ),
      ]
        .map(gridCsvField)
        .join(','),
    );
  return [head, ...body].join('\r\n') + '\r\n';
}
