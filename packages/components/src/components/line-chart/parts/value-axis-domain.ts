/** Domain and ticks of a value axis with scale, tick or bound options. */
import { getSymlogScale } from '../../../base/get-symlog-scale.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { Domain } from '../line-chart-core-types.js';
import { getNiceDomain } from '../line-chart-scale.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';
import { getLogDomain } from './value-axis-log.js';
import {
  applyLinearTicks,
  applyTickInterval,
  applyTickValues,
  getMinorCount,
  getMinorTicks,
  getSteps,
} from './value-axis-steps.js';

/** The bounds after `softMin`, `softMax` and `padding`; a hard bound stays as set. */
function getBounds(
  values: readonly number[],
  axis: WarLineChartYAxis,
): { values: number[]; min: number | undefined; max: number | undefined } {
  const { min, max } = axis;
  const all = values.filter(Number.isFinite);
  if (axis.extendToTicks)
    all.push(...(axis.tickValues ?? []).filter(Number.isFinite));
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
  applyTickInterval(domain, axis);
  return domain;
}

/** The decades of a symlog axis without those too close to zero to be read. */
function getSpacedTicks(
  domain: Domain,
  scale: ReturnType<typeof getSymlogScale>,
): number[] {
  const { min, max } = domain;
  const room = (scale.map(max) - scale.map(min)) / 14;
  // The shared scale always offers zero and the near decades.
  return scale
    .ticks(min, max)
    .filter((v) => v >= min && v <= max)
    .filter((v) => v === 0 || Math.abs(scale.map(v)) >= room);
}

/** The axis options with `min` and `max` the right way round. */
function getOrderedAxis(axis: WarLineChartYAxis): WarLineChartYAxis {
  const { min, max } = axis;
  if (min === undefined || max === undefined || min <= max) return axis;
  devWarn('war-line-chart', 'axis `min` is above `max`; they are swapped.');
  return { ...axis, min: max, max: min };
}

/** A linear or symlog domain with its ticks. */
function getNumericDomain(
  values: readonly number[],
  axis: WarLineChartYAxis,
  count: number,
): Domain {
  const domain = getLinearDomain(values, axis, count);
  if (axis.type === 'symlog') {
    const scale = getSymlogScale({ constant: axis.symlogConstant });
    domain.map = (value) => scale.map(value);
    if (axis.tickInterval === undefined) {
      domain.ticks = getSpacedTicks(domain, scale);
      applyLinearTicks(domain, count);
    }
  }
  applyTickValues(domain, axis);
  if (axis.type !== 'symlog')
    domain.minor = getMinorTicks(domain, getMinorCount(axis));
  return domain;
}

/** The domain, ticks and mapping of a value axis; `owner` is warned only once. */
export function getAxisDomain(
  values: readonly number[],
  options: WarLineChartYAxis,
  count: number,
  owner: object = options,
): Domain {
  const axis = getOrderedAxis(options);
  let domain: Domain;
  if (axis.type === 'log') {
    domain = getLogDomain(values, axis, owner);
    applyLinearTicks(domain, count);
    applyTickValues(domain, axis);
  } else domain = getNumericDomain(values, axis, count);
  if (axis.reverse) domain.reverse = true;
  return domain;
}
