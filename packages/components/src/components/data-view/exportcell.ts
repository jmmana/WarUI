/** One exported value, and what went wrong on the way. */
import { dataViewFeatures } from './features.js';
import type { WarDataViewExportContext, WarDataViewRowColumn } from './types.js';
import type { Host, WarDataViewExportOptions } from './exportdata-csv.js';

/** A column whose value could not be worked out: the first error and how many rows it hit. */
export type WarDataViewExportFailures = Map<string, { message: string; rowCount: number }>;

function computeValue(
  host: Host,
  options: WarDataViewExportOptions,
  item: Record<string, unknown>,
  column: WarDataViewRowColumn,
): unknown {
  const values = options.values ?? 'formatted';
  const mapped = options.columnMap?.[column.field]?.value;
  // Made only for a callback: one for each cell is garbage enough to hold the page.
  if (mapped || column.exportValue) {
    const context: WarDataViewExportContext = { column, format: options.format ?? 'csv', values };
    return mapped ? mapped(item, context) : column.exportValue!(item, context);
  }
  if (values === 'formatted' && column.format) {
    const text = dataViewFeatures.formatValue?.(host as never, item, column);
    if (typeof text === 'string') return text;
  }
  return item[column.field];
}

/** The value of one cell; a failure leaves it empty and is counted for its column. */
export function getExportCell(
  host: Host,
  options: WarDataViewExportOptions,
  item: Record<string, unknown>,
  column: WarDataViewRowColumn,
  failures: WarDataViewExportFailures,
): unknown {
  try {
    const value = computeValue(host, options, item, column);
    if (typeof (value as PromiseLike<unknown> | undefined)?.then !== 'function') return value;
    throw new Error('an asynchronous value is not supported');
  } catch (error) {
    const seen = failures.get(column.field);
    if (seen) seen.rowCount++;
    else failures.set(column.field, { message: (error as Error)?.message ?? String(error), rowCount: 1 });
    return null;
  }
}

/** `war-export-warning`, once for each column that failed. */
export function handleExportFailures(host: Host, failures: WarDataViewExportFailures): void {
  for (const [field, { message, rowCount }] of failures)
    host.emit('export-warning', { field, message, rowCount });
}
