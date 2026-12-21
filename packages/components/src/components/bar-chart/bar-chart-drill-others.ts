/** The folded Others row of `war-bar-chart` drilldown. */
import { readPath } from './bar-chart-layout.js';
import type { WarBarChartDrilldown } from './bar-chart-types.js';

export const OTHERS = '__others';
export type Others = { [OTHERS]: { from: number; to: number; offset: number } };
/** Ises the others. */
export const isOthers = (datum: unknown): datum is Others =>
  Boolean(datum && typeof datum === 'object' && OTHERS in datum);

/** Keeps the `top` largest rows and folds the rest into one Others row. */
export function computeRows(
  rows: unknown[],
  top: number,
  offset: number,
  host: { valueKey?: unknown; categoryKey?: unknown },
  options: WarBarChartDrilldown,
): unknown[] {
  if (rows.length <= top) return rows;
  const key = host.valueKey;
  const value = typeof key === 'string' ? key : 'value';
  const amount = (row: unknown) => Number(readPath(row, value)) || 0;
  const sorted = [...rows].sort((a, b) => amount(b) - amount(a));
  const rest = sorted.slice(top);
  const from = offset + top + 1;
  return [
    ...sorted.slice(0, top),
    {
      [String(host.categoryKey)]: options.othersLabel ?? 'Others',
      [value]: rest.reduce<number>((sum, row) => sum + amount(row), 0),
      [options.childrenKey ?? 'children']: rest,
      [OTHERS]: {
        from,
        to: Math.min(from + top - 1, offset + rows.length),
        offset: offset + top,
      },
    },
  ];
}
