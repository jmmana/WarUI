/** Slice layouts of the rings, sunburst, rose and multi series charts. */
import { computeShownSum, resolveArcSlices, type LayoutContext } from '../pie-chart-slices.js';
import type { Slice } from '../pie-chart-types.js';
import type { PieChartHost } from '../pie-chart-host.js';
import type { WarChartMark } from '../../chart-kit/chart-types.js';

/** Layout of the rings type: one ring per mark. */
function resolveRingsLayout(context: LayoutContext): Slice[] {
  const { chart, marks, radius, hole, sign, origin } = context;
  const width = (radius - hole) / Math.max(1, marks.length);
  const whole = chart.total ?? 100;
  return marks.map((mark, i) => {
    const outer = radius - i * width;
    const share = Math.min(1, chart.shownValue(mark) / whole);
    const end = origin + sign * share * chart.span;
    return {
      mark,
      from: Math.min(origin, end),
      to: Math.max(origin, end),
      inner: outer - width * 0.8,
      outer,
    };
  });
}

/** Layout of the sunburst type: one ring per depth level. */
function resolveSunburstLayout(context: LayoutContext): Slice[] {
  const { chart, marks, radius, hole } = context;
  const depth = (m: WarChartMark) => m.key.split('/').length;
  const levels = Math.max(1, ...marks.map(depth));
  const width = (radius - hole) / levels;
  const placed: Slice[] = [];
  const place = (parent: string, from: number, span: number) => {
    const level = parent ? parent.split('/').length : 0;
    const children = marks.filter(
      (m) =>
        depth(m) === level + 1 && (!parent || m.key.startsWith(`${parent}/`)),
    );
    let at = from;
    for (const slice of resolveArcSlices(
      context,
      children,
      hole + level * width,
      hole + (level + 1) * width,
      from,
      span,
      computeShownSum(chart, children),
    )) {
      placed.push(slice);
      const size = slice.to - slice.from;
      place(slice.mark.key, at, size);
      at += size;
    }
  };
  place('', 0, chart.span);
  return placed;
}

/** Layout of several series: one ring per series. */
function resolveSeriesLayout(context: LayoutContext, names: string[]): Slice[] {
  const { chart, marks, radius, hole } = context;
  const width = (radius - hole) / names.length;
  return names.flatMap((name, i) => {
    const own = marks.filter((m) => m.series === name);
    return resolveArcSlices(
      context,
      own,
      hole + i * width,
      hole + (i + 1) * width - 2,
      0,
      chart.span,
      chart.total ?? computeShownSum(chart, own),
    );
  });
}

/** Layout of the rose type: equal angles, radius by value. */
function resolveRoseLayout(context: LayoutContext): Slice[] {
  const { chart, marks, radius, hole, sign, origin } = context;
  const max = Math.max(...marks.map((m) => m.value), 0);
  const step = chart.span / Math.max(1, marks.length);
  return marks.map((mark, i) => ({
    mark,
    from: origin + (sign > 0 ? i : -i - 1) * step,
    to: origin + (sign > 0 ? i + 1 : -i) * step,
    inner: hole,
    // The area, not the radius, is proportional to the value.
    outer: Math.sqrt(
      hole ** 2 +
        (radius ** 2 - hole ** 2) * (max ? chart.shownValue(mark) / max : 0),
    ),
  }));
}

/** Picks the layout of a chart that is not a plain pie. */
export function resolveSpecialLayout(context: LayoutContext): Slice[] {
  const { chart } = context;
  if (chart.type === 'rings') return resolveRingsLayout(context);
  if (chart.type === 'sunburst') return resolveSunburstLayout(context);
  if (chart.series?.length)
    return resolveSeriesLayout(
      context,
      chart.series.map((s) => s.name),
    );
  return resolveRoseLayout(context);
}

type Prepare = (chart: PieChartHost, records: unknown[]) => WarChartMark[];

/** Marks of several series, or of every level of a sunburst. */
export function getNestedMarks(chart: PieChartHost, records: unknown[], prepare: Prepare): WarChartMark[] {
  if (chart.series?.length)
    return chart.series.flatMap((s) =>
      prepare(chart, s.data).map((m) => ({ ...m, series: s.name, key: `${s.name}/${m.label}` })),
    );
  const walk = (list: WarChartMark[], parent: string): WarChartMark[] =>
    list.flatMap((m) => {
      const key = parent ? `${parent}/${m.label}` : m.label;
      const children = m.children
        ? prepare(chart, m.children).map((c) => ({ ...c, color: m.color }))
        : [];
      return [{ ...m, key }, ...walk(children, key)];
    });
  return walk(prepare(chart, records), '');
}
