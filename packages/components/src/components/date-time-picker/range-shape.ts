import type { WarDateTimePickerRange } from './range-selection.js';

export type WarDateTimePickerValueShape = 'object' | 'tuple';
export type WarDateTimePickerEndBoundary = 'inclusive' | 'exclusive';
/** Converts one ISO day to and from the consumer's own date type. */
export interface WarDateTimePickerRangeAdapter {
  parse(value: unknown): string | null;
  format(day: string): unknown;
}

export interface RangeShapeOptions {
  shape?: WarDateTimePickerValueShape | undefined;
  boundary?: WarDateTimePickerEndBoundary | undefined;
  adapter?: 'iso' | 'date' | WarDateTimePickerRangeAdapter | undefined;
  format?: ((range: WarDateTimePickerRange) => unknown) | undefined;
  parse?: ((raw: unknown) => WarDateTimePickerRange | null) | undefined;
}

const DAY = 86_400_000;
const shiftDay = (day: string, days: number): string =>
  new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10);

export const dateAdapter: WarDateTimePickerRangeAdapter = {
  parse: (v) =>
    v instanceof Date && !Number.isNaN(v.getTime())
      ? new Date(v.getTime() - v.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 10)
      : null,
  format: (day) => new Date(`${day}T00:00:00`),
};
export const isoAdapter: WarDateTimePickerRangeAdapter = {
  parse: (v) => (typeof v === 'string' ? v.slice(0, 10) : null),
  format: (day) => day,
};
const pick = (o: RangeShapeOptions): WarDateTimePickerRangeAdapter =>
  o.adapter === 'date'
    ? dateAdapter
    : typeof o.adapter === 'object'
      ? o.adapter
      : isoAdapter;

/** The value as the consumer asked for it: shape, end boundary, adapter or custom formatter. */
export function rangeOutput(
  range: WarDateTimePickerRange,
  o: RangeShapeOptions,
): unknown {
  if (o.format) return o.format(range);
  const a = pick(o);
  const end =
    range.end && o.boundary === 'exclusive'
      ? shiftDay(range.end, 1)
      : range.end;
  const out = [
    range.start ? a.format(range.start) : null,
    end ? a.format(end) : null,
  ];
  return o.shape === 'tuple' ? out : { start: out[0], end: out[1] };
}

/** The inverse of `rangeOutput`; accepts tuples, objects or a custom parser. */
export function rangeInput(
  raw: unknown,
  o: RangeShapeOptions,
): WarDateTimePickerRange | null {
  if (o.parse) return o.parse(raw);
  const a = pick(o);
  const pair = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object'
      ? [(raw as { start?: unknown }).start, (raw as { end?: unknown }).end]
      : null;
  if (!pair) return null;
  const start = pair[0] == null ? null : a.parse(pair[0]);
  let end = pair[1] == null ? null : a.parse(pair[1]);
  if (end && o.boundary === 'exclusive') end = shiftDay(end, -1);
  return { start, end };
}

export const sameRange = (
  a: WarDateTimePickerRange | undefined,
  b: WarDateTimePickerRange | undefined,
): boolean =>
  (a?.start ?? null) === (b?.start ?? null) &&
  (a?.end ?? null) === (b?.end ?? null);
