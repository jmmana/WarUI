/** Domain and ticks of a value axis with scale, tick or bound options. */
import { getSymlogScale } from '../../../base/get-symlog-scale.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { Domain } from '../line-chart-core-types.js';
import { getNiceDomain } from '../line-chart-scale.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';

/** A tick value without floating point noise. */
function getCleanValue(value: number): number {
  return Number(value.toPrecision(12));
}

/** Every `step` from the first multiple in `min` to `max`, at most 1000. */
function getSteps(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  const first = Math.ceil(min / step - 1e-9);
  for (let k = first; k * step <= max + step * 1e-9 && out.length < 1000; k++)
    out.push(getCleanValue(k * step));
  return out;
}

/** `count` evenly spaced values inside every pair of major ticks, and before the first. */
function getMinorTicks(domain: Domain, count: number): number[] {
  const { min, max, ticks } = domain;
  if (ticks.length < 2) return [];
  const gap = ticks[1]! - ticks[0]!;
  const out: number[] = [];
  for (let i = -1; i < ticks.length; i++) {
    const from = ticks[i] ?? ticks[0]! - gap;
    const span = (ticks[i + 1] ?? from + gap) - from;
    for (let k = 1; k <= count; k++) {
      const v = getCleanValue(from + (span * k) / (count + 1));
      if (v >= min && v <= max) out.push(v);
    }
  }
  return out;
}

/** A log axis: decade ticks, values at zero or below left out of the domain. */
function getLogDomain(
  values: readonly number[],
  axis: WarLineChartYAxis,
): Domain {
  const base = axis.logBase && axis.logBase > 1 ? axis.logBase : 10;
  const positive = values.filter((v) => v > 0);
  if (positive.length < values.filter(Number.isFinite).length)
    devWarn('war-line-chart', 'a log axis cannot place values at or below 0.');
  const log = (v: number) => Math.log(v) / Math.log(base);
  const low = axis.min && axis.min > 0 ? axis.min : Math.min(...positive);
  const high = axis.max && axis.max > 0 ? axis.max : Math.max(...positive);
  const isNice = axis.nice !== false;
  const from = Number.isFinite(low) ? low : 1;
  const to = Number.isFinite(high) ? Math.max(high, from) : base;
  const min = isNice && !axis.min ? base ** Math.floor(log(from) + 1e-9) : from;
  let max = isNice && !axis.max ? base ** Math.ceil(log(to) - 1e-9) : to;
  if (max <= min) max = min * base;
  const ticks: number[] = [];
  const minor: number[] = [];
  for (
    let e = Math.floor(log(min) + 1e-9);
    base ** e <= max * (1 + 1e-9);
    e++
  ) {
    const decade = getCleanValue(base ** e);
    if (decade >= min * (1 - 1e-9)) ticks.push(decade);
    if (axis.minorTicks)
      for (let k = 2; k < base; k++) {
        const v = getCleanValue(decade * k);
        if (v >= min && v <= max) minor.push(v);
      }
  }
  const map = (v: number) => log(Math.max(v, min));
  return { min, max, step: min, ticks, minor, map };
}

/** The bounds after `softMin`, `softMax` and `padding`; a hard bound stays as set. */
function getBounds(
  values: readonly number[],
  axis: WarLineChartYAxis,
): { values: number[]; min: number | undefined; max: number | undefined } {
  let { min, max } = axis;
  if (min !== undefined && max !== undefined && min > max) {
    devWarn('war-line-chart', 'axis `min` is above `max`; they are swapped.');
    [min, max] = [max, min];
  }
  const all = values.filter(Number.isFinite);
  for (const soft of [axis.softMin, axis.softMax])
    if (soft !== undefined && Number.isFinite(soft)) all.push(soft);
  const share = axis.padding && axis.padding > 0 ? axis.padding : 0;
  if (share && all.length) {
    const low = Math.min(...all);
    const high = Math.max(...all);
    const extra = (high - low) * share;
    all.push(low - extra, high + extra);
  }
  return { values: all, min, max };
}

/** A linear or symlog axis. */
function getLinearDomain(
  values: readonly number[],
  axis: WarLineChartYAxis,
  count: number,
): Domain {
  const bounds = getBounds(values, axis);
  const domain = getNiceDomain(bounds.values, {
    ...(bounds.min !== undefined && { min: bounds.min }),
    ...(bounds.max !== undefined && { max: bounds.max }),
    includeZero: axis.includeZero ?? false,
    tickCount: axis.tickCount ?? count,
  });
  if (axis.nice === false && bounds.values.length) {
    const ends = axis.includeZero ? [0, ...bounds.values] : bounds.values;
    domain.min = bounds.min ?? Math.min(...ends);
    domain.max = bounds.max ?? Math.max(...ends);
    if (domain.max <= domain.min) domain.max = domain.min + 1;
    domain.ticks = getSteps(domain.min, domain.max, domain.step);
  }
  if (axis.tickInterval && axis.tickInterval > 0) {
    domain.step = axis.tickInterval;
    domain.ticks = getSteps(domain.min, domain.max, axis.tickInterval);
  }
  return domain;
}

/** The decades of a symlog axis without those too close to zero to be read. */
function getSpacedTicks(
  domain: Domain,
  scale: ReturnType<typeof getSymlogScale>,
): number[] {
  const room = (scale.map(domain.max) - scale.map(domain.min)) / 14;
  return scale
    .ticks(domain.min, domain.max)
    .filter((v) => v === 0 || Math.abs(scale.map(v)) >= room);
}

/** The domain, ticks and mapping of a value axis. */
export function getAxisDomain(
  values: readonly number[],
  axis: WarLineChartYAxis,
  count: number,
): Domain {
  let domain: Domain;
  if (axis.type === 'log') domain = getLogDomain(values, axis);
  else {
    domain = getLinearDomain(values, axis, count);
    if (axis.type === 'symlog') {
      const scale = getSymlogScale({ constant: axis.symlogConstant });
      domain.map = (value) => scale.map(value);
      domain.ticks = getSpacedTicks(domain, scale);
    } else if (axis.minorTicks && axis.minorTicks > 0)
      domain.minor = getMinorTicks(domain, Math.floor(axis.minorTicks));
  }
  if (axis.tickValues)
    domain.ticks = axis.tickValues.filter(
      (v) => v >= domain.min && v <= domain.max,
    );
  if (axis.reverse) domain.reverse = true;
  return domain;
}
