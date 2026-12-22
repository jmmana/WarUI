import type { LineDataOptions } from './line-chart-data-types.js';

/** Whether `next` counts as new data under the chosen strategy. */
export function isLineChartChanged(
  prev: { data: unknown; version?: unknown },
  next: { data: unknown; version?: unknown },
  mode: LineDataOptions['changeDetection'] = 'reference',
): boolean {
  if (mode === 'manual') return false;
  if (mode === 'version') return prev.version !== next.version;
  if (prev.data === next.data) return false;
  if (mode === 'shallow') {
    const a = prev.data;
    const b = next.data;
    return !(
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((v, i) => v === b[i])
    );
  }
  return true;
}

export { isLineChartChanged as lineChartChanged };
