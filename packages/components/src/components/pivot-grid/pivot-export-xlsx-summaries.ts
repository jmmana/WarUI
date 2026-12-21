import type { WarPivotGridExportRow } from './pivot-export-types.js';

/** Rows with their summary rows moved above or below their details. */
export function getPlacedSummaryRows(
  rows: readonly WarPivotGridExportRow[],
  position: 'above' | 'below',
): WarPivotGridExportRow[] {
  const out = [...rows];
  const under = (r: WarPivotGridExportRow, p: readonly string[]) =>
    r.kind === 'value' && p.length > 0 && p.every((x, i) => r.path[i] === x);
  for (let i = 0; i < out.length; i++) {
    const r = out[i] as WarPivotGridExportRow;
    if (r.kind !== 'subtotal') continue;
    let a = i;
    while (a > 0 && under(out[a - 1] as WarPivotGridExportRow, r.path)) a--;
    let b = i;
    while (
      b + 1 < out.length &&
      under(out[b + 1] as WarPivotGridExportRow, r.path)
    )
      b++;
    if (position === 'above' && a < i) {
      out.splice(i, 1);
      out.splice(a, 0, r);
    } else if (position === 'below' && b > i) {
      out.splice(i, 1);
      out.splice(b, 0, r);
    }
  }
  return out;
}
