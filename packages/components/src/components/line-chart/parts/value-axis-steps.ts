/** Positions of the major and minor ticks of a linear value axis. */
import { devWarn } from '../../../base/dev-warn.js';
import type { Domain } from '../line-chart-core-types.js';
import { getNiceStep } from '../line-chart-scale-math.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';

const MAX_MINOR_TICKS = 20;
/** Minor ticks between two majors when only a minor grid asks for them. */
const GRID_MINOR_TICKS = 4;
const MAX_TICKS = 200;

/** A tick value without floating point noise. */
export function getCleanValue(value: number): number {
  return Number(value.toPrecision(12));
}

/** Every `offset + n * step` from `min` to `max`, at most 1000. */
export function getSteps(
  min: number,
  max: number,
  step: number,
  offset = 0,
): number[] {
  const out: number[] = [];
  const first = Math.ceil((min - offset) / step - 1e-9);
  for (let k = first; out.length < 1000; k++) {
    const value = offset + k * step;
    if (value > max + step * 1e-9) break;
    out.push(getCleanValue(value));
  }
  return out;
}

/** Readable linear ticks, for a scale whose own ticks leave the axis without labels. */
export function applyLinearTicks(domain: Domain, count: number): void {
  if (domain.ticks.length >= 2) return;
  domain.step = getNiceStep((domain.max - domain.min) / Math.max(2, count));
  domain.ticks = getSteps(domain.min, domain.max, domain.step);
}

/** Ticks at the asked interval, widened until no more than `maxTickCount` fit. */
export function applyTickInterval(
  domain: Domain,
  axis: WarLineChartYAxis,
): void {
  const { tickInterval, tickOffset } = axis;
  if (tickInterval === undefined) return;
  if (!(tickInterval > 0) || !Number.isFinite(tickInterval)) {
    devWarn('war-line-chart', '`tickInterval` must be above 0; it is ignored.');
    return;
  }
  const most =
    axis.maxTickCount && axis.maxTickCount >= 1 ? axis.maxTickCount : MAX_TICKS;
  const fits = (domain.max - domain.min) / tickInterval + 1;
  const factor = Math.max(1, Math.ceil(fits / most));
  if (factor > 1)
    devWarn(
      'war-line-chart',
      `too many ticks; the interval used is ${tickInterval * factor}.`,
    );
  domain.step = tickInterval * factor;
  const offset = Number.isFinite(tickOffset) ? tickOffset! : 0;
  domain.ticks = getSteps(domain.min, domain.max, domain.step, offset);
}

/** How many minor ticks go between two majors; 0 for none. */
export function getMinorCount(axis: WarLineChartYAxis): number {
  const minor = axis.minorTicks;
  const asked =
    typeof minor === 'object' ? (minor.count ?? 5) - 1 : (minor ?? 0);
  const count = asked > 0 ? asked : axis.minorGrid ? GRID_MINOR_TICKS : 0;
  return Math.min(MAX_MINOR_TICKS, Math.floor(count));
}

/** `count` evenly spaced values inside every pair of major ticks and in the partial intervals at both ends. */
export function getMinorTicks(domain: Domain, count: number): number[] {
  const { min, max, ticks } = domain;
  if (ticks.length < 2 || count < 1) return [];
  const last = ticks.length - 1;
  const before = ticks[0]! - (ticks[1]! - ticks[0]!);
  const after = ticks[last]! + (ticks[last]! - ticks[last - 1]!);
  const ends = [before, ...ticks, after];
  const out: number[] = [];
  for (let i = 0; i < ends.length - 1; i++) {
    const from = ends[i]!;
    const span = ends[i + 1]! - from;
    for (let k = 1; k <= count; k++) {
      const value = getCleanValue(from + (span * k) / (count + 1));
      if (value >= min && value <= max) out.push(value);
    }
  }
  return out;
}

/** The explicit ticks: sorted, once each, numbers only and inside the domain. */
export function applyTickValues(domain: Domain, axis: WarLineChartYAxis): void {
  if (!axis.tickValues) return;
  if (axis.tickInterval !== undefined || axis.tickCount !== undefined)
    devWarn(
      'war-line-chart',
      '`tickValues` replaces `tickCount` and `tickInterval`.',
    );
  domain.ticks = [...new Set(axis.tickValues.filter(Number.isFinite))]
    .filter((v) => v >= domain.min && v <= domain.max)
    .sort((a, b) => a - b);
}
