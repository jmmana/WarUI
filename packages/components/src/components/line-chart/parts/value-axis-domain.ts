/** Domain and ticks of a value axis with scale, tick or bound options. */
import { getExtent } from '../../../base/get-extent.js';
import { getSymlogScale } from '../../../base/get-symlog-scale.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { Domain } from '../line-chart-core-types.js';
import { getNiceDomain } from '../line-chart-scale-math.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';
import { getAxisValues } from './value-axis-bounds.js';
import { getLogDomain } from './value-axis-log.js';
import { applyTickSpacing } from './value-axis-spacing.js';
import {
  applyLinearTicks,
  applyTickInterval,
  applyTickValues,
  getMinorCount,
  getMinorTicks,
  getSteps,
} from './value-axis-steps.js';

/** A linear or symlog axis. */
function getLinearDomain(
  values: readonly number[],
  axis: WarLineChartYAxis,
  count: number,
): Domain {
  const { min, max } = axis;
  const domain = getNiceDomain(values, {
    ...(min !== undefined && { min }),
    ...(max !== undefined && { max }),
    // A `baseline` takes the place of zero.
    includeZero: (axis.baseline === undefined && axis.includeZero) || false,
    tickCount: axis.tickCount ?? count,
  });
  if (axis.nice === false && values.length) {
    const ends =
      axis.includeZero && axis.baseline === undefined ? [0, ...values] : values;
    const [low, high] = getExtent(ends);
    domain.min = min ?? low;
    domain.max = max ?? high;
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
  data: readonly number[],
  options: WarLineChartYAxis,
  count: number,
  owner: object = options,
  plotHeight?: number,
): Domain {
  const axis = getOrderedAxis(options);
  const values = getAxisValues(data, axis, plotHeight);
  let domain: Domain;
  if (axis.type === 'log') {
    // The values at or below 0 are still told to the log axis, which warns.
    domain = getLogDomain(values, axis, owner);
    applyLinearTicks(domain, count);
    applyTickValues(domain, axis);
  } else domain = getNumericDomain(values, axis, count);
  if (plotHeight) applyTickSpacing(domain, axis, plotHeight);
  if (axis.overflow === 'clamp') domain.clamp = true;
  if (axis.reverse) domain.reverse = true;
  return domain;
}

/** True when the domain depends on how tall the plot is. */
export function isPlotSized(axis: WarLineChartYAxis | undefined): boolean {
  const padding = axis?.padding;
  return Boolean(
    axis?.minTickSpacing ||
    (typeof padding === 'object' && padding.unit === 'pixel'),
  );
}
