/** Selects which pivot rows and columns become chart categories and series. */
import type { WarPivotGridExportTable } from './pivot-export.js';
import type { WarPivotGridChartDataOptions } from './pivot-chart.js';

/** Lists the table row indexes that become chart categories. */
export function getChartRows(t: WarPivotGridExportTable, o: WarPivotGridChartDataOptions): number[] {
  const rowIdx: number[] = [];
  t.rows.forEach((r, i) => {
    if (r.kind === 'grandTotal' && !o.includeTotals) return;
    if (r.kind === 'subtotal' && !o.includeTotals) {
      if (
        o.categoryLevel === undefined ||
        r.path.length !== o.categoryLevel + 1
      )
        return;
    } else if (
      r.kind === 'value' &&
      o.categoryLevel !== undefined &&
      r.path.length !== o.categoryLevel + 1
    )
      return;
    rowIdx.push(i);
  });
  return rowIdx;
}

/** Lists the table column indexes that become chart series. */
export function getChartColumns(
  t: WarPivotGridExportTable,
  fieldIds: readonly string[],
  o: WarPivotGridChartDataOptions,
): number[] {
  const width = t.rows[0]?.values.length ?? 0;
  const colIdx: number[] = [];
  for (let c = 0; c < width; c++) {
    const kind = t.colKinds?.[c] ?? 'value';
    if (kind !== 'value' && !o.includeTotals) continue;
    const vi = t.rows[0]?.valueIdx[c] ?? 0;
    if (o.valueField && fieldIds[vi] !== o.valueField) continue;
    colIdx.push(c);
  }
  return colIdx;
}
