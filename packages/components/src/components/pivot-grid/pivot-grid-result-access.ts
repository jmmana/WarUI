import { PivotEngine, pivotCellKey } from './pivot-engine.js';
import type { WarPivotGridCellRecordsOptions, WarPivotGridResult } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

/** Executes getEngine for WarPivotGrid. */
export function getEngine(host: PivotGridHost): PivotEngine | undefined {
  return host.engine;
}

/** Executes getResult for WarPivotGrid. */
export function getResult(host: PivotGridHost): WarPivotGridResult | undefined {
  return host.result;
}

/** Executes getDataSource for WarPivotGrid. */
export function getDataSource(host: PivotGridHost): readonly WarPivotGridRecord[] {
  return host.dataSource?.data ?? host.data ?? host.provided;
}

/** Executes getCellValue for WarPivotGrid. */
export function getCellValue(host: PivotGridHost, rowPath: readonly string[] = [], colPath: readonly string[] = [], valueField: number | string = 0, options: { raw?: boolean } = {},): unknown {
  const result = host.result;
  if (!result) return undefined;
  const vi =
    typeof valueField === 'number'
      ? valueField
      : result.values.findIndex((v) => v.id === valueField);
  if (vi < 0) return undefined;
  const key = pivotCellKey(rowPath, colPath);
  if (options.raw && result.raw) return result.raw[key]?.[vi];
  return result.cells[key]?.[vi];
}

/** Executes getCellRecords for WarPivotGrid. */
export function getCellRecords(host: PivotGridHost, rowPath: readonly string[] = [], colPath: readonly string[] = [], options: WarPivotGridCellRecordsOptions = {},): WarPivotGridRecord[] {
  const records =
    host.engine?.getCellRecords(rowPath, colPath, options) ?? [];
  host.emit('cell-drill-through', {
    rowPath,
    colPath,
    count: records.length,
  });
  return records;
}

/** Executes getInferredSchema for WarPivotGrid. */
export function getInferredSchema(host: PivotGridHost) {
  return host.engine?.getInferredSchema() ?? {};
}

/** Executes getDataQualityReport for WarPivotGrid. */
export function getDataQualityReport(host: PivotGridHost) {
  return host.engine?.getDataQualityReport();
}
