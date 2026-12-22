/* The fill of each region and the entries of the legend. */
import { getBreaks, getClass } from '@warlockcode/warui-core/geo/classify';
import { seriesColor } from '../chart-kit/chart-element-constants.js';
import type { WarGeoClassMethod, WarGeoScale } from './geo-map-types.js';

export interface ColorOptions {
  scale: WarGeoScale;
  steps: number;
  classMethod: WarGeoClassMethod;
  breaks: readonly number[] | undefined;
  colors: readonly string[] | Readonly<Record<string, string>> | undefined;
  format: (value: number) => string;
}

export interface GeoLegendEntry {
  /** Class number or category: what the legend hides. */
  key: string;
  label: string;
  color: string;
}

export interface GeoColors {
  kind: WarGeoScale;
  entries: GeoLegendEntry[];
  /** Ends of a continuous scale. */
  domain: [number, number];
  classOf: (value: unknown) => string | undefined;
  fillOf: (value: unknown) => string;
}

export const NO_DATA_FILL = 'var(--war-geo-no-data, var(--_no-data))';

/** A colour between the low and high tokens; `t` from 0 to 1. */
export function getMixedColor(t: number): string {
  const share = Math.round(Math.max(0, Math.min(1, t)) * 100);
  return `color-mix(in oklab, var(--war-geo-high, var(--_high)) ${share}%, var(--war-geo-low, var(--_low)))`;
}

/** A number when the value is one, otherwise undefined. */
function getNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

/** One colour per distinct value. */
function createCategoricalColors(
  values: readonly unknown[],
  options: ColorOptions,
): GeoColors {
  const names = [
    ...new Set(
      values
        .filter((v) => v !== undefined && v !== null && v !== '')
        .map((v) => String(v as string)),
    ),
  ];
  const list = Array.isArray(options.colors)
    ? (options.colors as readonly string[])
    : undefined;
  const byCategory = list
    ? undefined
    : (options.colors as Readonly<Record<string, string>> | undefined);
  const entries = names.map((name, i) => ({
    key: name,
    label: name,
    color: list?.[i % list.length] ?? byCategory?.[name] ?? seriesColor(i),
  }));
  const byName = new Map(entries.map((e) => [e.key, e.color]));
  const classOf = (value: unknown) => {
    const name = String(value);
    return byName.has(name) ? name : undefined;
  };
  return {
    kind: 'categorical',
    entries,
    domain: [0, 0],
    classOf,
    fillOf: (value) => byName.get(classOf(value) ?? '') ?? NO_DATA_FILL,
  };
}

/** Classes between limits, one colour and legend row each. */
function createSteppedColors(
  numbers: readonly number[],
  options: ColorOptions,
): GeoColors {
  const breaks = options.breaks?.length
    ? [...options.breaks].sort((a, b) => a - b)
    : getBreaks(numbers, options.steps, options.classMethod);
  const count = Math.max(0, breaks.length - 1);
  const list = Array.isArray(options.colors)
    ? (options.colors as readonly string[])
    : undefined;
  const entries = Array.from({ length: count }, (_, i) => ({
    key: String(i),
    // Isolated left to right, so that ranges keep their order in RTL.
    label: `\u2066${options.format(breaks[i]!)} – ${options.format(breaks[i + 1]!)}\u2069`,
    color:
      list?.[i % list.length] ?? getMixedColor(count > 1 ? i / (count - 1) : 1),
  }));
  const classOf = (value: unknown) => {
    const number = getNumber(value);
    return number === undefined || !count
      ? undefined
      : String(getClass(number, breaks));
  };
  return {
    kind: 'stepped',
    entries,
    domain: [breaks[0] ?? 0, breaks.at(-1) ?? 0],
    classOf,
    fillOf: (value) => entries[Number(classOf(value))]?.color ?? NO_DATA_FILL,
  };
}

/** The colour scale of the region values. */
export function createColors(
  values: readonly unknown[],
  options: ColorOptions,
): GeoColors {
  if (options.scale === 'categorical')
    return createCategoricalColors(values, options);
  const numbers = values
    .map(getNumber)
    .filter((v): v is number => v !== undefined);
  if (options.scale === 'stepped') return createSteppedColors(numbers, options);
  const min =
    options.breaks?.[0] ?? numbers.reduce((a, b) => Math.min(a, b), Infinity);
  const max =
    options.breaks?.at(-1) ??
    numbers.reduce((a, b) => Math.max(a, b), -Infinity);
  const domain: [number, number] = Number.isFinite(min) ? [min, max] : [0, 0];
  const span = domain[1] - domain[0];
  return {
    kind: 'continuous',
    entries: [],
    domain,
    classOf: () => undefined,
    fillOf: (value) => {
      const number = getNumber(value);
      if (number === undefined) return NO_DATA_FILL;
      return getMixedColor(span ? (number - domain[0]) / span : 1);
    },
  };
}
