import {
  parseTypedValue,
  ratioToValue,
  snapAndClamp,
  valueToRatio,
} from '../slider/slider-model.js';

export type WarRangeSliderType = 'number' | 'date' | 'time';
export type WarRangeSliderMode = 'range' | 'single' | 'at-least' | 'at-most';
export type WarRangeSliderCrossing = 'stop' | 'swap' | 'push';
export type WarRangeSliderGapMode = 'block' | 'push';
export type WarRangeSliderScale = 'linear' | 'log' | 'power' | 'custom';
export type WarRangeSliderInput = number | string | Date | null;
export type WarRangeSliderValue = readonly WarRangeSliderInput[];

export interface WarRangeSliderScaleFn {
  toPosition(value: number, min: number, max: number): number;
  fromPosition(ratio: number, min: number, max: number): number;
}

export interface WarRangeSliderRules {
  min: number;
  max: number;
  step: number;
  precision: number;
  minGap: number;
  maxSpan: number | null;
  gapMode: WarRangeSliderGapMode;
  crossing: WarRangeSliderCrossing;
  pullAlong: boolean;
  blocked: readonly { from: number; to: number }[];
}

export interface WarRangeSliderMove {
  points: number[];
  /** Thumb that holds the focus after the move (changes when thumbs swap). */
  index: number;
  /** Rule that limited the move, if any. */
  limit: 'min' | 'max' | 'gap' | 'span' | 'blocked' | null;
}

/** Parses the `value` attribute: JSON array or a comma separated list. */
export function parseRangeValue(
  raw: string | null,
): WarRangeSliderValue | null {
  if (raw === null) return null;
  const text = raw.trim();
  if (!text) return [];
  if (text.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(text);
      return Array.isArray(parsed) ? (parsed as WarRangeSliderValue) : [];
    } catch {
      return [];
    }
  }
  return text.split(',').map((part) => part.trim() || null);
}

/** Internal numbers of a public value: dates are UTC milliseconds, times are seconds. */
export function toRawValue(
  input: WarRangeSliderInput | undefined,
  type: WarRangeSliderType,
): number | null {
  return parseTypedValue(input ?? null, type);
}

/** Public form of an internal number. */
export function fromRawValue(
  raw: number,
  type: WarRangeSliderType,
): number | string {
  if (type === 'date') return new Date(raw).toISOString().slice(0, 10);
  if (type === 'time') {
    const total = Math.round(raw);
    const hours = String(Math.floor(total / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    return `${hours}:${minutes}`;
  }
  return raw;
}

function snap(value: number, rules: WarRangeSliderRules): number {
  return snapAndClamp(value, rules.min, rules.max, rules.step, rules.precision)
    .value;
}

/** Clamps, snaps and orders a whole set of points, then applies gap and span. */
export function normalizePoints(
  points: readonly number[],
  rules: WarRangeSliderRules,
): number[] {
  const out = points.map((p) => snap(p, rules)).sort((a, b) => a - b);
  const span = rules.max - rules.min;
  const gap = Math.min(rules.minGap, span / Math.max(1, out.length - 1));
  for (let i = 1; i < out.length; i += 1)
    out[i] = Math.max(out[i]!, out[i - 1]! + gap);
  for (let i = out.length - 1; i >= 0; i -= 1)
    out[i] = Math.min(out[i]!, rules.max - gap * (out.length - 1 - i));
  if (rules.maxSpan !== null && out.length > 1) {
    const wide = Math.max(rules.maxSpan, gap * (out.length - 1));
    for (let i = 1; i < out.length; i += 1)
      out[i] = Math.min(out[i]!, out[0]! + wide);
  }
  return out;
}

function leaveBlocked(
  value: number,
  from: number,
  rules: WarRangeSliderRules,
): number {
  for (const zone of rules.blocked)
    if (value > zone.from && value < zone.to)
      return from <= zone.from ? zone.from : zone.to;
  return value;
}

/** Moves one thumb and applies crossing, gap, span and blocked-zone rules. */
export function moveThumb(
  points: readonly number[],
  index: number,
  target: number,
  rules: WarRangeSliderRules,
): WarRangeSliderMove {
  const out = [...points];
  let at = Math.max(0, Math.min(index, out.length - 1));
  let limit: WarRangeSliderMove['limit'] =
    target < rules.min ? 'min' : target > rules.max ? 'max' : null;
  let value = snap(target, rules);
  const free = leaveBlocked(value, out[at]!, rules);
  if (free !== value) {
    value = free;
    limit = 'blocked';
  }
  if (rules.crossing === 'swap') {
    out.splice(at, 1);
    let next = out.findIndex((p) => p > value);
    if (next === -1) next = out.length;
    out.splice(next, 0, value);
    return { points: out, index: next, limit };
  }
  const gap = rules.minGap;
  const pushes = rules.crossing === 'push' || rules.gapMode === 'push';
  if (pushes) {
    const low = rules.min + gap * at;
    const high = rules.max - gap * (out.length - 1 - at);
    const bounded = Math.min(high, Math.max(low, value));
    if (bounded !== value) limit = 'gap';
    out[at] = bounded;
    for (let i = at + 1; i < out.length; i += 1)
      out[i] = Math.max(out[i]!, out[i - 1]! + gap);
    for (let i = at - 1; i >= 0; i -= 1)
      out[i] = Math.min(out[i]!, out[i + 1]! - gap);
  } else {
    const low = at > 0 ? out[at - 1]! + gap : rules.min;
    const high = at < out.length - 1 ? out[at + 1]! - gap : rules.max;
    const bounded = Math.max(low, Math.min(high, value));
    if (bounded !== value) limit = 'gap';
    out[at] = bounded;
  }
  const last = out.length - 1;
  if (
    rules.maxSpan !== null &&
    last > 0 &&
    out[last]! - out[0]! > rules.maxSpan
  ) {
    limit = 'span';
    if (rules.pullAlong) {
      if (at === 0)
        for (let i = 1; i <= last; i += 1)
          out[i] = Math.min(out[i]!, out[0]! + rules.maxSpan);
      else
        for (let i = 0; i < last; i += 1)
          out[i] = Math.max(out[i]!, out[last]! - rules.maxSpan);
    } else if (at === 0) out[0] = out[last]! - rules.maxSpan;
    else out[at] = out[0]! + rules.maxSpan;
  }
  at = Math.min(at, last);
  return { points: out.map((p) => snap(p, rules)), index: at, limit };
}

/** Moves every thumb by the same distance, keeping the width. */
export function shiftPoints(
  points: readonly number[],
  delta: number,
  rules: WarRangeSliderRules,
): number[] {
  if (!points.length) return [];
  const safe = Math.max(
    rules.min - points[0]!,
    Math.min(rules.max - points[points.length - 1]!, delta),
  );
  return points.map((p) => snap(p + safe, rules));
}

export function positionOf(
  value: number,
  min: number,
  max: number,
  scale: WarRangeSliderScale,
  exponent: number,
  fn: WarRangeSliderScaleFn | null,
): number {
  return valueToRatio(value, min, max, scale, exponent, fn);
}

export function valueAt(
  ratio: number,
  min: number,
  max: number,
  scale: WarRangeSliderScale,
  exponent: number,
  fn: WarRangeSliderScaleFn | null,
): number {
  return ratioToValue(ratio, min, max, scale, exponent, fn);
}

/**
 * Counts data points per bar. `maxPoints` reads every n-th point of very large
 * inputs and scales the counts back, so the result says it is an estimate.
 */
export function binData(
  data: readonly number[],
  bins: number,
  min: number,
  max: number,
  maxPoints = 100_000,
): { counts: number[]; sampled: boolean; total: number } {
  const size = Math.max(1, Math.min(200, Math.floor(bins)));
  const counts = new Array<number>(size).fill(0);
  const stride = Math.max(1, Math.ceil(data.length / Math.max(1, maxPoints)));
  const span = max - min || 1;
  for (let i = 0; i < data.length; i += stride) {
    const value = data[i]!;
    if (!Number.isFinite(value) || value < min || value > max) continue;
    const bin = Math.min(size - 1, Math.floor(((value - min) / span) * size));
    counts[bin] = counts[bin]! + stride;
  }
  return { counts, sampled: stride > 1, total: data.length };
}

export interface WarRangeSliderAdapter<T = unknown> {
  toModel(source: T): WarRangeSliderValue;
  fromModel(value: WarRangeSliderValue): T;
}

/** Adapter for `{ from, to }` shaped data. */
export const warRangeSliderObjectAdapter: WarRangeSliderAdapter<{
  from: number | null;
  to: number | null;
}> = {
  toModel: (source) => [source.from, source.to],
  fromModel: (value) => ({
    from: (value[0] ?? null) as number | null,
    to: (value[value.length - 1] ?? null) as number | null,
  }),
};

/** Static markup of a range for server rendering, before the element upgrades. */
export function renderWarRangeSliderSsr(options: {
  label: string;
  value: WarRangeSliderValue;
  min?: number;
  max?: number;
}): string {
  const escape = (text: string) =>
    text.replace(
      /[&<>"]/g,
      (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c,
    );
  const value = options.value
    .map((v) => (v === null ? '' : String(v)))
    .join(',');
  return `<war-range-slider label="${escape(options.label)}" value="${escape(value)}" min="${options.min ?? 0}" max="${options.max ?? 100}"><span data-ssr>${escape(options.label)}: ${escape(value.replace(',', ' – '))}</span></war-range-slider>`;
}
