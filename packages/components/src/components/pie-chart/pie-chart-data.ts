import type { PieChartHost } from './pie-chart-host.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { shares } from './pie-chart-geometry.js';
import type * as Grouping from './features/grouping.js';
import { toNumber } from '../chart-kit/chart-element.js';

/** Problems found in the current records. */
export function getWarnings(chart: PieChartHost): string[] {
  return [...chart.warnings];
}

/** Clean for the pie chart. @exception default-path */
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

/** Group for the pie chart: unchanged until a grouping limit loads the feature. */
export function resolveGroups(
  chart: PieChartHost,
  marks: WarChartMark[],
): WarChartMark[] {
  return chart.feature<typeof Grouping>('grouping')?.resolveGroups(chart, marks) ?? marks;
}

/** Prepare for the pie chart. @exception default-path */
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
