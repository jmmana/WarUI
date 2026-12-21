/** Value axis domain and tick values of `war-bar-chart`. */
import { durationTicks, timeTicks } from './bar-chart-time.js';
import { customScale } from './bar-chart-scales.js';
import type { WarBarChartValueAxis } from './bar-chart-types.js';

type Domain = { low: number; high: number; ticks: number[] };

/** Round tick values covering `min` to `max`, about `count` of them. */
export function computeTicks(
  min: number,
  max: number,
  count: number,
): number[] {
  const span = max - min || 1;
  const raw = span / Math.max(1, (count || 5) - 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  const step =
    (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) *
    power;
  const first = Math.floor(min / step);
  const last = Math.ceil((max === min ? min + 1 : max) / step);
  return Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12)),
  );
}

/** Computes the domain and ticks of a time or duration axis. */
function computeTimeDomain(
  min: number,
  max: number,
  count: number,
  axis: WarBarChartValueAxis,
): Domain {
  const low = axis.min ?? min;
  const high = axis.max ?? (max > low ? max : low + 1);
  const ticks =
    axis.type === 'time'
      ? timeTicks(low, high, count, axis.timeZone ?? 'UTC', axis.timeInterval)
      : durationTicks(low, high, count);
  return { low, high, ticks };
}

/** Computes the domain and decade ticks of a log axis. */
function computeLogDomain(max: number, axis: WarBarChartValueAxis): Domain {
  const low = axis.min && axis.min > 0 ? axis.min : 1;
  const top = Math.ceil(Math.log10(Math.max(axis.max ?? max, low * 10)));
  const first = Math.floor(Math.log10(low));
  const ticks = Array.from(
    { length: top - first + 1 },
    (_, i) => 10 ** (first + i),
  );
  return { low: ticks[0]!, high: ticks.at(-1)!, ticks };
}

/** Computes the domain and ticks of a linear axis. */
function computeLinearDomain(
  min: number,
  max: number,
  count: number,
  axis: WarBarChartValueAxis,
): Domain {
  const span = max - min || 1;
  const extra = span * (axis.padding ?? 0);
  const from = axis.min ?? (min < 0 ? min - extra : min);
  const to = axis.max ?? (max > 0 ? max + extra : max);
  const nice = computeTicks(from, to, count);
  const low = axis.min ?? (axis.nice === false ? from : nice[0]!);
  const high = axis.max ?? (axis.nice === false ? to : nice.at(-1)!);
  let ticks = axis.tickValues;
  const step = axis.tickInterval;
  if (!ticks && step && step > 0) {
    const start = Math.ceil(low / step);
    const length = Math.floor(high / step) - start + 1;
    ticks = Array.from({ length: Math.min(200, length) }, (_, i) =>
      Number(((start + i) * step).toPrecision(12)),
    );
  }
  ticks ??= computeTicks(low, high, count);
  return {
    low,
    high: high === low ? low + 1 : high,
    ticks: ticks.filter((t) => t >= low && t <= high),
  };
}

/** Domain and ticks of the value axis. */
export function computeValueTicks(
  min: number,
  max: number,
  count: number,
  axis: WarBarChartValueAxis,
): { low: number; high: number; ticks: number[] } {
  if (axis.type === 'time' || axis.type === 'duration')
    return computeTimeDomain(min, max, count, axis);
  if (axis.type === 'log') return computeLogDomain(max, axis);
  const custom = customScale(axis.type)?.({
    min,
    max,
    constant: axis.symlogConstant,
  });
  if (custom) {
    const [from, to] = custom.nice?.(min, max) ?? [min, max];
    const low = axis.min ?? (axis.nice === false ? min : from);
    const high = axis.max ?? (axis.nice === false ? max : to);
    return { low, high, ticks: custom.ticks(low, high, count) };
  }
  return computeLinearDomain(min, max, count, axis);
}
