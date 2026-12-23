/** Domain and ticks of a log value axis. */
import { getExtent } from '../../../base/get-extent.js';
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
  const [first, last] = getExtent(positive);
  const low = hardMin ?? first;
  const high = hardMax ?? last;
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

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** The power of `base` that `value` is, when it is one. */
function getExponent(value: number, base: number): number | undefined {
  const exponent = Math.log(value) / Math.log(base);
  const whole = Math.round(exponent);
  return Math.abs(exponent - whole) < 1e-9 ? whole : undefined;
}

/** How the ticks are written, and which minor ticks get a label. */
function getLogLabels(
  axis: WarLineChartYAxis,
  base: number,
  ends: { min: number; max: number },
): Pick<Domain, 'format' | 'power' | 'labelled'> {
  const out: Pick<Domain, 'format' | 'power' | 'labelled'> = {};
  const { logNotation, showMinorLabels } = axis.labels ?? {};
  const name = base === Math.E ? 'e' : String(getCleanValue(base));
  if (logNotation === 'superscript') {
    out.power = (value, chart) => {
      const exponent = getExponent(value, base);
      return exponent === undefined
        ? undefined
        : chart.localize.message('lineChartPower', { base: name, exponent });
    };
    out.format = (value) => {
      const exponent = getExponent(value, base);
      if (exponent === undefined) return undefined;
      const digits = String(Math.abs(exponent)).replace(
        /\d/g,
        (d) => SUPERSCRIPTS[Number(d)]!,
      );
      return `${name}${exponent < 0 ? '⁻' : ''}${digits}`;
    };
  }
  if (logNotation === 'compact')
    out.format = (value) =>
      new Intl.NumberFormat(undefined, { notation: 'compact' }).format(value);
  const decades = Math.log(ends.max / ends.min) / Math.log(base);
  const isAsked =
    showMinorLabels ?? Boolean(axis.minorTicks && decades < 2 - 1e-9);
  if (isAsked) out.labelled = getMinorLabelValues(base, ends);
  return out;
}

/** 2× and 5× every decade, inside the domain. */
function getMinorLabelValues(
  base: number,
  { min, max }: { min: number; max: number },
): number[] {
  const out: number[] = [];
  const first = Math.floor(Math.log(min) / Math.log(base));
  for (let e = first; out.length < 24 && base ** e <= max; e++)
    for (const k of [2, 5]) {
      const value = getCleanValue(base ** e * k);
      if (k < base && value >= min && value <= max) out.push(value);
    }
  return out;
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
    ...getLogLabels(axis, base, { min, max }),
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
