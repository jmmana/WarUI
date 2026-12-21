/** Value scales of the primary and extra axes of `war-bar-chart`. */
import { breakUnit, normalizeBreaks } from './bar-chart-breaks.js';
import type { ValueDomains } from './bar-chart-layout-domain.js';
import type { PlacedAxis } from './bar-chart-layout-room.js';
import { customScale } from './bar-chart-scales.js';
import type { BarLayoutInput } from './bar-chart-layout.js';

type Plot = { x: number; y: number; width: number; height: number };

/** Computes the extra value units that the axis breaks take up. */
function computeBreakUnit(
  breaks: ReturnType<typeof normalizeBreaks>['breaks'],
  domains: ValueDomains,
  plotLength: number,
) {
  const { low, high } = domains;
  const removed = breaks.reduce((sum, b) => sum + b.to - b.from, 0);
  const gapPx = breaks.reduce((sum, b) => sum + (b.gapSize ?? 12), 0);
  const gapUnits =
    breaks.length && plotLength > gapPx
      ? ((high - low - removed) * (gapPx / breaks.length)) /
        (plotLength - gapPx)
      : 0;
  return breaks.length ? breakUnit(breaks, gapUnits) : undefined;
}

/** Creates the scale of one extra value axis. */
function createExtraScale(a: PlacedAxis, plot: Plot, horizontal: boolean) {
  const own = customScale(a.spec.type)?.({ min: a.low, max: a.high });
  const isLog = a.spec.type === 'log';
  const u = (v: number) =>
    own ? own.map(v) : isLog ? Math.log10(Math.max(v, a.low)) : v;
  return (value: number) => {
    const share = (u(value) - u(a.low)) / (u(a.high) - u(a.low));
    return horizontal
      ? plot.x + share * plot.width
      : plot.y + plot.height - share * plot.height;
  };
}

/** Creates the primary scale, the extra axes and the scale lookup per series. */
export function createValueScales(
  input: BarLayoutInput,
  domains: ValueDomains,
  plot: Plot,
  placedAxes: PlacedAxis[],
) {
  const { horizontal } = input;
  const valueAxis = input.valueAxis ?? {};
  const { low, high } = domains;
  const custom = customScale(valueAxis.type)?.({
    min: low,
    max: high,
    constant: valueAxis.symlogConstant,
  });
  const axisBreaks = normalizeBreaks(valueAxis.breaks, low, high).breaks;
  const plotLength = horizontal ? plot.width : plot.height;
  const broken = computeBreakUnit(axisBreaks, domains, plotLength);
  const unit = (v: number) =>
    broken
      ? broken(v)
      : custom
        ? custom.map(v)
        : valueAxis.type === 'log'
          ? Math.log10(Math.max(v, low))
          : v;
  const scale = (value: number) => {
    let share = (unit(value) - unit(low)) / (unit(high) - unit(low));
    if (valueAxis.reverse) share = 1 - share;
    return horizontal
      ? plot.x + share * plot.width
      : plot.y + plot.height - share * plot.height;
  };
  const axes = placedAxes.map((a) => ({
    id: a.spec.id,
    index: a.index,
    side: a.side,
    distance: a.distance,
    size: a.size,
    visible: a.spec.visible !== false,
    low: a.low,
    high: a.high,
    ticks: a.ticks,
    scale: createExtraScale(a, plot, horizontal),
  }));
  const scaleFor = (series: number) => {
    const k = input.axisIndex?.[series] ?? -1;
    return k < 0 ? scale : (axes.find((a) => a.index === k)?.scale ?? scale);
  };
  return { scale, axes, scaleFor, axisBreaks };
}
