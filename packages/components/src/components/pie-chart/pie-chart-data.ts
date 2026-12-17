import type { PieChartHost } from './pie-chart-host.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { shares } from './pie-chart-geometry.js';
import { toNumber } from '../chart-kit/chart-element.js';

/** Problems found in the current records. */
export function getWarnings(chart: PieChartHost): string[] {
  return [...chart.warnings];
}

/** Clean for the pie chart. */
export function resolveCleanData(
  chart: PieChartHost,
  records: unknown[],
): WarChartMark[] {
  const out: WarChartMark[] = [];
  const seen = new Set<string>();
  for (const mark of chart.readRecords(records)) {
    if (seen.has(mark.key)) {
      chart.warnings.push(`Duplicate label "${mark.label}"`);
      mark.key = `${mark.label} (${out.length + 1})`;
    }
    seen.add(mark.key);
    if (!Number.isFinite(mark.value)) {
      if (!mark.children) chart.warnings.push(`No value for "${mark.label}"`);
      mark.value = mark.children
        ? resolveCleanData(chart, mark.children).reduce(
            (a, m) => a + m.value,
            0,
          )
        : 0;
    }
    if (mark.value < 0) {
      chart.warnings.push(`Negative value for "${mark.label}"`);
      if (chart.negativePolicy === 'error')
        throw new Error(`Negative value for "${mark.label}"`);
      if (chart.negativePolicy === 'skip') continue;
      mark.value = -mark.value;
    }
    if (mark.value === 0 && chart.zeroPolicy === 'hide') continue;
    out.push(mark);
  }
  return out;
}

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

/** Prepare for the pie chart. */
export function applyPreparation(
  chart: PieChartHost,
  records: unknown[],
): WarChartMark[] {
  const marks = resolveGroups(
    chart,
    chart.sortMarks(resolveCleanData(chart, records)),
  );
  marks.forEach((m, i) => (m.color = chart.colorFor(m, i)));
  const shown = marks.filter((m) => !chart.hiddenKeys.includes(m.label));
  const whole = chart.total ?? shown.reduce((a, m) => a + m.value, 0);
  const parts = shares(
    shown.map((m) => m.value),
    whole,
    chart.percentPrecision,
    !chart.exactPercent,
  );
  shown.forEach((m, i) => (m.percent = parts[i]));
  return marks;
}

/** Total of the visible slices. */
export function getTotal(chart: PieChartHost): number {
  return chart.visible().reduce((a, m) => a + (toNumber(m.value) ?? 0), 0);
}
