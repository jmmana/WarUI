import {
  type OverlapPolicy,
  instantToWall,
  offsetAt,
  partsToWall,
  resolveZone,
  wallParts,
  wallToInstant,
} from './zone.js';
import { type WarDateAdapter } from './adapter.js';

export type ValueType =
  'date' | 'iso' | 'epoch' | 'plain-date' | 'plain-time' | 'adapter';
export type IsoFormat = 'date' | 'local' | 'utc' | 'offset';
export type IsoPrecision = 'minute' | 'second' | 'millisecond';
export type Precision = 'day' | 'minute' | 'second' | 'millisecond';
export type InvalidReason = 'unparseable' | 'impossible-date' | 'out-of-range';

export interface CodecOptions {
  zone: string;
  overlap: OverlapPolicy;
  epochUnit: 'ms' | 's';
  isoFormat: IsoFormat;
  isoPrecision: IsoPrecision;
  adapter?: WarDateAdapter | undefined;
}

export type Parsed =
  | { kind: 'empty' }
  | { kind: 'ok'; ms: number }
  | { kind: 'invalid'; reason: InvalidReason };

const ISO =
  /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:\d{2})?)?$/;
const PLAIN_TIME = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{3}))?)?$/;

export const isPlain = (type: ValueType): boolean =>
  type === 'plain-date' || type === 'plain-time';

const pad = (n: number, width = 2): string => String(n).padStart(width, '0');

/** Infers the value type of a first non-empty value. Plain-looking strings stay ISO. */
export function inferType(raw: unknown): ValueType | undefined {
  if (raw instanceof Date) return 'date';
  if (typeof raw === 'string') return 'iso';
  if (typeof raw === 'number') return 'epoch';
  return undefined;
}

export function parseValue(
  raw: unknown,
  type: ValueType,
  options: CodecOptions,
): Parsed {
  if (raw === null || raw === undefined || raw === '') return { kind: 'empty' };
  const bad: Parsed = { kind: 'invalid', reason: 'unparseable' };
  switch (type) {
    case 'date':
      return raw instanceof Date && !Number.isNaN(raw.getTime())
        ? { kind: 'ok', ms: raw.getTime() }
        : bad;
    case 'epoch':
      return typeof raw === 'number' && Number.isFinite(raw)
        ? { kind: 'ok', ms: options.epochUnit === 's' ? raw * 1000 : raw }
        : bad;
    case 'adapter':
      return options.adapter?.isValid(raw)
        ? { kind: 'ok', ms: options.adapter.toInstant(raw) }
        : bad;
    case 'plain-time': {
      const m = typeof raw === 'string' ? PLAIN_TIME.exec(raw) : null;
      if (!m) return bad;
      const wall = partsToWall({
        hour: Number(m[1]),
        minute: Number(m[2]),
        second: Number(m[3] ?? 0),
        millisecond: Number(m[4] ?? 0),
      });
      return wall === undefined
        ? { kind: 'invalid', reason: 'impossible-date' }
        : { kind: 'ok', ms: wall };
    }
    case 'plain-date':
    case 'iso': {
      const m = typeof raw === 'string' ? ISO.exec(raw) : null;
      if (!m || (type === 'plain-date' && m[4] !== undefined)) return bad;
      const wall = partsToWall({
        year: Number(m[1]),
        month: Number(m[2]),
        day: Number(m[3]),
        hour: Number(m[4] ?? 0),
        minute: Number(m[5] ?? 0),
        second: Number(m[6] ?? 0),
        millisecond: Number((m[7] ?? '0').padEnd(3, '0')),
      });
      if (wall === undefined)
        return { kind: 'invalid', reason: 'impossible-date' };
      if (type === 'plain-date') return { kind: 'ok', ms: wall };
      const suffix = m[8];
      if (suffix === 'Z') return { kind: 'ok', ms: wall };
      if (suffix !== undefined) {
        const sign = suffix.startsWith('-') ? -1 : 1;
        const offset =
          sign *
          (Number(suffix.slice(1, 3)) * 60 + Number(suffix.slice(4, 6))) *
          60_000;
        return { kind: 'ok', ms: wall - offset };
      }
      return {
        kind: 'ok',
        ms: wallToInstant(wall, options.zone, options.overlap),
      };
    }
  }
}

/** `YYYY-MM-DD[THH:mm[:ss[.SSS]]]` of a wall time. */
export function formatWall(
  wall: number,
  precision: IsoPrecision | 'date',
  separator = 'T',
): string {
  const p = wallParts(wall);
  const date = `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)}`;
  if (precision === 'date') return date;
  const time = `${pad(p.hour)}:${pad(p.minute)}`;
  if (precision === 'minute') return `${date}${separator}${time}`;
  const seconds = `${time}:${pad(p.second)}`;
  return precision === 'second'
    ? `${date}${separator}${seconds}`
    : `${date}${separator}${seconds}.${pad(p.millisecond, 3)}`;
}

export function formatPlainTime(wall: number, precision: IsoPrecision): string {
  return formatWall(wall, precision).slice(11);
}

export function formatOffset(offsetMs: number): string {
  const sign = offsetMs < 0 ? '-' : '+';
  const minutes = Math.abs(offsetMs) / 60_000;
  return `${sign}${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** Serializes the internal milliseconds to the public value of `type`. */
export function serializeValue(
  ms: number,
  type: ValueType,
  options: CodecOptions,
): unknown {
  switch (type) {
    case 'date':
      return new Date(ms);
    case 'epoch':
      return options.epochUnit === 's' ? Math.trunc(ms / 1000) : ms;
    case 'adapter':
      return options.adapter?.fromInstant(ms) ?? new Date(ms);
    case 'plain-date':
      return formatWall(ms, 'date');
    case 'plain-time':
      return formatPlainTime(ms, options.isoPrecision);
    case 'iso': {
      if (options.isoFormat === 'date')
        return formatWall(instantToWall(ms, options.zone), 'date');
      if (options.isoFormat === 'utc')
        return `${formatWall(ms, options.isoPrecision)}Z`;
      const wall = instantToWall(ms, options.zone);
      const text = formatWall(wall, options.isoPrecision);
      return options.isoFormat === 'local'
        ? text
        : `${text}${formatOffset(offsetAt(ms, options.zone))}`;
    }
  }
}

/** Converts internal milliseconds between the instant and plain (wall) representations. */
export function convertKind(
  ms: number,
  fromPlain: boolean,
  toPlain: boolean,
): number {
  if (fromPlain === toPlain) return ms;
  const zone = resolveZone('local');
  return fromPlain ? wallToInstant(ms, zone) : instantToWall(ms, zone);
}

export interface PrecisionOptions {
  precision: Precision;
  minuteStep: number;
  mode: 'truncate' | 'round' | 'ceil';
}

/** Applies precision and step to wall milliseconds. Round mode rounds half up. */
export function normalizePrecision(wall: number, o: PrecisionOptions): number {
  const unit =
    o.precision === 'day'
      ? 86_400_000
      : o.precision === 'minute'
        ? 60_000 * Math.max(1, Math.floor(o.minuteStep))
        : o.precision === 'second'
          ? 1000
          : 1;
  if (unit === 1) return wall;
  const rounded =
    o.mode === 'ceil'
      ? Math.ceil(wall / unit)
      : Math.floor(wall / unit + (o.mode === 'round' ? 0.5 : 0));
  return rounded * unit;
}
