export type GridAggDisplay = 'value' | 'percentOfParent' | 'percentOfTotal';

export interface GridPercentCell {
  readonly raw: number;
  readonly display: number;
  readonly text: string;
  readonly title: string;
}

/** Percent display for sibling values; rounding remainder goes to the largest value so siblings sum to exactly 100. */
export function gridPercentDisplay(
  values: readonly number[],
  parentTotal: number,
  mode: GridAggDisplay,
  decimals = 1,
): GridPercentCell[] {
  const f = 10 ** decimals;
  if (mode === 'value' || parentTotal === 0)
    return values.map((v) => ({
      raw: v,
      display: v,
      text: String(v),
      title: `Raw: ${v}`,
    }));
  const pct = values.map((v) => Math.round((v / parentTotal) * 100 * f) / f);
  const sum = pct.reduce((a, b) => a + b, 0);
  const siblings = values.reduce((a, b) => a + b, 0);
  if (
    mode === 'percentOfParent' &&
    siblings === parentTotal &&
    pct.length > 0
  ) {
    const diff = Math.round((100 - sum) * f) / f;
    const idx = values.indexOf(Math.max(...values));
    pct[idx] = Math.round(((pct[idx] ?? 0) + diff) * f) / f;
  }
  return values.map((v, i) => ({
    raw: v,
    display: pct[i] ?? 0,
    text: `${(pct[i] ?? 0).toFixed(decimals)}%`,
    title: `Raw: ${v}`,
  }));
}
