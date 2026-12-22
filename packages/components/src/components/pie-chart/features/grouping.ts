/** Joins small or surplus slices into one "Other" slice. */
import type { PieChartHost } from '../pie-chart-host.js';
import type { WarChartMark } from '../../chart-kit/chart-types.js';

/** Group for the pie chart. */
export function resolveGroups(
  chart: PieChartHost,
  marks: WarChartMark[],
): WarChartMark[] {
  const sum = marks.reduce((a, m) => a + m.value, 0);
  let small = chart.groupBelow
    ? marks.filter((m) => (m.value / sum) * 100 < chart.groupBelow)
    : [];
  if (chart.maxSlices > 1 && marks.length - small.length >= chart.maxSlices) {
    const keep = [...marks]
      .sort((a, b) => b.value - a.value)
      .slice(0, chart.maxSlices - 1);
    small = marks.filter((m) => !keep.includes(m));
  }
  if (small.length < 2) return marks;
  const label = chart.text.other;
  return [
    ...marks.filter((m) => !small.includes(m)),
    {
      key: label,
      label,
      color: 'var(--war-chart-other-color, var(--war-color-border))',
      value: small.reduce((a, m) => a + m.value, 0),
      children: small.map((m) => ({
        [chart.labelField]: m.label,
        [chart.valueField]: m.value,
      })),
      raw: small.map((m) => m.raw),
    },
  ];
}
