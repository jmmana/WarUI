/* `aggregate` of the chart base: groups raw rows by label. */
import type { ChartElementHost } from '../chart-element-host.js';

/** One record per label, with the sum, count or average of its values. */
export function getGroupedRecords(host: ChartElementHost, records: unknown[]): unknown[] {
  const groups = new Map<string, number[]>();
  for (const mark of host.readRecords(records)) {
    const values = groups.get(mark.label) ?? [];
    if (host.aggregate === 'count' || Number.isFinite(mark.value))
      values.push(mark.value);
    groups.set(mark.label, values);
  }
  return [...groups].map(([label, values]) => {
    const sum = values.reduce((a, b) => a + b, 0);
    const value =
      host.aggregate === 'count'
        ? values.length
        : host.aggregate === 'average'
          ? sum / values.length
          : sum;
    return [label, value];
  });
}
