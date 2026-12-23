/** Domain and ticks of a log value axis. */
import { devWarn } from '../../../base/dev-warn.js';
import type { Domain } from '../line-chart-core-types.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';
import { getCleanValue } from './value-axis-steps.js';

/** More decades than this cannot be read, so their labels are thinned. */
const MAX_DECADE_LABELS = 12;
const MAX_MINOR_PER_DECADE = 8;

/** Charts already told that values were left out. */
const warned = new WeakSet<object>();

/** The base of the axis: above 1, else 10. */
function getBase(axis: WarLineChartYAxis): number {
  const { logBase } = axis;
  if (logBase === undefined) return 10;
  if (logBase > 1 && Number.isFinite(logBase)) return logBase;
  devWarn('war-line-chart', '`logBase` must be above 1; 10 is used.');
  return 10;
}

/** Says once per chart that values at or below 0 are left as gaps. */
function handleLeftOutValues(values: readonly number[], owner: object): void {
  if (warned.has(owner) || !values.some((v) => v <= 0)) return;
  warned.add(owner);
  devWarn(
    'war-line-chart',
    'a log axis cannot place values at or below 0; see `nonPositive`.',
  );
}

/** The labelled decades and, when all are labelled, the minor ticks inside them. */
function getLogTicks(
  base: number,
  min: number,
  max: number,
  hasMinor: boolean,
): { ticks: number[]; minor: number[] } {
  const log = (v: number) => Math.log(v) / Math.log(base);
  const first = Math.floor(log(min) + 1e-9);
  const last = Math.floor(log(max) + 1e-9);
  const every = Math.max(1, Math.ceil((last - first + 1) / MAX_DECADE_LABELS));
  const skip = Math.max(1, Math.ceil((base - 2) / MAX_MINOR_PER_DECADE));
  const ticks: number[] = [];
  const minor: number[] = [];
  for (let e = Math.ceil(first / every) * every; e <= last; e += every) {
    const decade = getCleanValue(base ** e);
    if (decade >= min * (1 - 1e-9)) ticks.push(decade);
  }
  if (hasMinor && every === 1)
    for (let e = first; e <= last; e++)
      for (let k = 2; k < base; k += skip) {
        const value = getCleanValue(base ** e * k);
        if (value >= min && value <= max) minor.push(value);
      }
  return { ticks, minor };
}

/** The ends of the axis: rounded outward to powers, unless a hard bound is set. */
function getLogEnds(
  positive: readonly number[],
  axis: WarLineChartYAxis,
  base: number,
): { min: number; max: number } {
  const log = (v: number) => Math.log(v) / Math.log(base);
  const hardMin = axis.min && axis.min > 0 ? axis.min : undefined;
  const hardMax = axis.max && axis.max > 0 ? axis.max : undefined;
  const low = hardMin ?? Math.min(...positive);
  const high = hardMax ?? Math.max(...positive);
  const isNice = axis.nice !== false;
  const from = Number.isFinite(low) ? low : 1;
  const to = Number.isFinite(high) ? Math.max(high, from) : base;
  let min = hardMin ?? (isNice ? base ** Math.floor(log(from) + 1e-9) : from);
  let max = hardMax ?? (isNice ? base ** Math.ceil(log(to) - 1e-9) : to);
  if (max <= min && hardMax !== undefined && hardMin === undefined)
    min = base ** (Math.ceil(log(max) - 1e-9) - 1);
  if (max <= min) max = min * base;
  return { min, max };
}

/** A log axis: decade ticks; values at zero or below are left out. */
export function getLogDomain(
  values: readonly number[],
  axis: WarLineChartYAxis,
  owner: object,
): Domain {
  const base = getBase(axis);
  handleLeftOutValues(values, owner);
  const positive = values.filter((v) => v > 0 && Number.isFinite(v));
  const log = (v: number) => Math.log(v) / Math.log(base);
  const { min, max } = getLogEnds(positive, axis, base);
  const hasMinor = Boolean(axis.minorTicks || axis.minorGrid);
  const { ticks, minor } = getLogTicks(base, min, max, hasMinor);
  return {
    min,
    max,
    step: min,
    ticks,
    minor,
    map: (v) => log(Math.max(v, min)),
    // `clamp` draws them at the minimum, which `map` does.
    isGap: axis.nonPositive === 'clamp' ? () => false : (v) => !(v > 0),
  };
}
