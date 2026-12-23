import type { PivotGridHost } from './pivot-grid-host.js';
import { fromColumnar, toColumnar } from './pivot-perf.js';
import type { WarPivotGridColumnarData } from './pivot-perf.js';

/** Executes loadColumnar for WarPivotGrid. */
export function loadColumnar(host: PivotGridHost, data: WarPivotGridColumnarData): void {
  const records = fromColumnar(data);
  host.data = records;
  host.emit('data-ingested', {
    rowCount: data.rowCount,
    columns: Object.keys(data.columns),
  });
}

/** Executes toColumnar for WarPivotGrid. */
export function formatToColumnar(host: PivotGridHost): { data: WarPivotGridColumnarData; inconsistent: string[] } {
  return toColumnar(host.getDataSource());
}
