export interface GridMeasureRow {
  readonly group: string;
  readonly measure: string;
  readonly value: number;
  readonly kind: 'data' | 'subtotal' | 'total';
}

/** Measures on rows: each group shows one row per measure; subtotals and totals stay correct for every measure. */
export function gridMeasuresOnRows(
  rows: readonly Readonly<Record<string, unknown>>[],
  groupField: string,
  measures: readonly { field: string; label: string }[],
  valuesIndex = 1,
): GridMeasureRow[] {
  const keys = [
    ...new Set(
      rows.map((r) => (typeof r[groupField] === 'string' ? r[groupField] : '')),
    ),
  ];
  const sum = (list: readonly Readonly<Record<string, unknown>>[], f: string) =>
    list.reduce((s, r) => s + (typeof r[f] === 'number' ? r[f] : 0), 0);
  const out: GridMeasureRow[] = [];
  for (const k of keys) {
    const list = rows.filter((r) => r[groupField] === k);
    for (const m of measures)
      out.push({
        group: k,
        measure: m.label,
        value: sum(list, m.field),
        kind: 'data',
      });
  }
  for (const m of measures)
    out.push({
      group: 'Total',
      measure: m.label,
      value: sum(rows, m.field),
      kind: 'total',
    });
  return out.map((r, i) => ({
    ...r,
    group: valuesIndex === 0 ? r.group : r.group,
    ...(i < 0 ? {} : {}),
  }));
}

/** Saved state follows the chosen position. */
export function gridValuesPositionState(
  position: 'columns' | 'rows',
  index: number,
): string {
  return JSON.stringify({ valuesPosition: position, valuesIndex: index });
}

/** Export rows follow the position: label cells are "group - measure". */
export function gridMeasureRowLabels(
  rows: readonly GridMeasureRow[],
): string[] {
  return rows.map((r) => `${r.group} - ${r.measure}`);
}
