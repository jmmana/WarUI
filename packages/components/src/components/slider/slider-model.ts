import { formatNumber } from '@warlockcode/warui-core';

export type WarSliderValueType = 'number' | 'date' | 'time' | 'duration';
export type WarSliderDisplayAs = 'value' | 'percentage' | 'relative';
export type WarSliderOrientation = 'horizontal' | 'vertical';

export interface WarSliderStop {
  key?: string | number;
  value?: string | number;
  label?: string;
  [prop: string]: unknown;
}

export interface NormalizedSliderStop {
  index: number;
  key: string | number;
  label: string;
}

export interface ResolvedBounds {
  min: number;
  max: number;
  reversedBounds: boolean;
}

export interface SnapResult {
  value: number;
  clamped: boolean;
  bound: 'min' | 'max' | null;
}

const MS_PER_DAY = 86_400_000;
const DEFAULT_DATE_MIN = Date.UTC(2025, 0, 1);
const DEFAULT_DATE_MAX = Date.UTC(2025, 11, 31);

/** Normalizes stop definitions into an evenly indexed list with keys and labels. */
export function normalizeStops(
  stops: ReadonlyArray<WarSliderStop | string | number> | null | undefined,
  labelField = 'label',
  valueField = 'value',
): NormalizedSliderStop[] {
  if (!Array.isArray(stops) || stops.length === 0) return [];
  return stops.map((item, index) => {
    if (typeof item === 'string' || typeof item === 'number') {
      return { index, key: item, label: String(item) };
    }
    const record: Record<string, unknown> =
      item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    const rawKey: unknown =
      record[valueField] ??
      record['key'] ??
      record['value'] ??
      record[labelField] ??
      index;
    const key =
      typeof rawKey === 'string' || typeof rawKey === 'number'
        ? rawKey
        : String(index);
    const rawLabel: unknown = record[labelField] ?? record['label'] ?? key;
    const label =
      typeof rawLabel === 'string' || typeof rawLabel === 'number'
        ? String(rawLabel)
        : String(key);
    return { index, key, label };
  });
}

/** Counts decimal places of a finite number, including scientific notation. */
export function decimalPlaces(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const text = String(value).toLowerCase();
  const expIndex = text.indexOf('e');
  if (expIndex !== -1) {
    const mantissa = text.slice(0, expIndex);
    const exponent = Number(text.slice(expIndex + 1));
    const dot = mantissa.indexOf('.');
    const fracLen = dot === -1 ? 0 : mantissa.length - dot - 1;
    return Math.max(0, fracLen - exponent);
  }
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

/** Parses a number, date, time-of-day, or duration into the shared numeric model. */
export function parseTypedValue(
  input: number | string | Date | null | undefined,
  type: WarSliderValueType,
): number | null {
  if (input === null || input === undefined) return null;

  if (type === 'number') {
    if (typeof input === 'number') return Number.isFinite(input) ? input : null;
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (!trimmed) return null;
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  }

  if (type === 'date') {
    if (input instanceof Date) {
      const ms = input.getTime();
      return Number.isFinite(ms) ? ms : null;
    }
    if (typeof input === 'number') return Number.isFinite(input) ? input : null;
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (!trimmed) return null;
      if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : null;
      }
      const parsed = Date.parse(trimmed);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  }

  if (type === 'time') {
    if (typeof input === 'number') return Number.isFinite(input) ? input : null;
    if (input instanceof Date) {
      return (
        input.getUTCHours() * 3600 +
        input.getUTCMinutes() * 60 +
        input.getUTCSeconds()
      );
    }
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (!trimmed) return null;
      const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
      if (match) {
        const h = Number(match[1]);
        const m = Number(match[2]);
        const s = match[3] ? Number(match[3]) : 0;
        return h * 3600 + m * 60 + s;
      }
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  }

  // duration (seconds)
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const hms = /^(\d+):(\d{2}):(\d{2})$/.exec(trimmed);
    if (hms) {
      return Number(hms[1]) * 3600 + Number(hms[2]) * 60 + Number(hms[3]);
    }
    const ms = /^(\d+):(\d{2})$/.exec(trimmed);
    if (ms) {
      return Number(ms[1]) * 60 + Number(ms[2]);
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** Forgiving locale-aware number parser for linked inputs. */
export function parseLocaleNumber(raw: string, locale: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let group = ',';
  let decimal = '.';
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    for (const part of parts) {
      if (part.type === 'group') group = part.value;
      if (part.type === 'decimal') decimal = part.value;
    }
  } catch {
    // Fallback to standard separators.
  }

  // Normalize unicode minus and strip whitespace / percent / currency characters.
  let cleaned = trimmed
    .replace(/\u2212/g, '-')
    .replace(/[\s\u00a0\u202f%+$€£¥]/g, '');

  if (!cleaned || cleaned === '-' || cleaned === '.' || cleaned === ',') {
    return null;
  }

  // Handle locale separators carefully while still accepting plain JS decimals.
  const hasGroup = group && cleaned.includes(group);
  const hasDecimal = decimal && cleaned.includes(decimal);

  if (decimal === ',' && group === '.') {
    if (hasDecimal) {
      cleaned = cleaned.split(group).join('').replace(decimal, '.');
    } else if (hasGroup) {
      // Single dot with 1-2 trailing digits (e.g. "12.5") is likely a decimal dot.
      const parts = cleaned.split('.');
      if (parts.length === 2 && parts[1] && parts[1].length !== 3) {
        // Keep as decimal dot.
      } else {
        cleaned = parts.join('');
      }
    }
  } else {
    if (hasGroup) cleaned = cleaned.split(group).join('');
    if (decimal !== '.' && hasDecimal) cleaned = cleaned.replace(decimal, '.');
  }

  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Resolves effective numeric bounds, handling reversed min/max safely. */
export function resolveBounds(
  minInput: number | string | Date | null | undefined,
  maxInput: number | string | Date | null | undefined,
  type: WarSliderValueType,
  stopCount: number,
): ResolvedBounds {
  if (stopCount > 0) {
    return { min: 0, max: Math.max(0, stopCount - 1), reversedBounds: false };
  }

  const defaultMin = type === 'date' ? DEFAULT_DATE_MIN : 0;
  const defaultMax =
    type === 'date'
      ? DEFAULT_DATE_MAX
      : type === 'time'
        ? 86_400
        : type === 'duration'
          ? 3600
          : 100;

  const parsedMin = parseTypedValue(minInput, type) ?? defaultMin;
  const parsedMax = parseTypedValue(maxInput, type) ?? defaultMax;

  if (parsedMin > parsedMax) {
    return { min: parsedMax, max: parsedMin, reversedBounds: true };
  }
  return { min: parsedMin, max: parsedMax, reversedBounds: false };
}

/** Resolves effective step size for the active type and stop list. */
export function resolveStep(
  stepInput: number | null | undefined,
  type: WarSliderValueType,
  stopCount: number,
): number {
  if (stopCount > 0) return 1;
  if (typeof stepInput === 'number' && Number.isFinite(stepInput) && stepInput > 0) {
    return stepInput;
  }
  if (type === 'date') return MS_PER_DAY;
  if (type === 'time') return 900;
  if (type === 'duration') return 60;
  return 1;
}

/** Resolves effective decimal precision for snapping and display. */
export function resolvePrecision(
  precision: number | null | undefined,
  step: number,
  min: number,
  type: WarSliderValueType,
): number {
  if (
    typeof precision === 'number' &&
    Number.isInteger(precision) &&
    precision >= 0
  ) {
    return Math.min(precision, 10);
  }
  if (type !== 'number') return 0;
  return Math.min(Math.max(decimalPlaces(step), decimalPlaces(min)), 10);
}

/** Clamps and snaps a raw numeric value onto the valid step grid without float noise. */
export function snapAndClamp(
  raw: number,
  min: number,
  max: number,
  step: number,
  precision: number,
): SnapResult {
  let bound: 'min' | 'max' | null = null;
  let clamped = raw;
  if (clamped < min) {
    clamped = min;
    bound = 'min';
  } else if (clamped > max) {
    clamped = max;
    bound = 'max';
  }

  const steps = Math.round((clamped - min) / step);
  let snapped = min + steps * step;
  if (snapped < min) snapped = min;
  if (snapped > max) snapped = max;

  const rounded = Number(snapped.toFixed(precision));
  const value = Object.is(rounded, -0) ? 0 : rounded;

  return {
    value,
    clamped: bound !== null,
    bound,
  };
}

/** Converts a numeric value to its percentage (0..100) along `[min, max]`. */
export function valueToPercent(value: number, min: number, max: number): number {
  const span = max - min;
  if (span <= 0) return 0;
  const pct = ((value - min) / span) * 100;
  return Math.min(100, Math.max(0, pct));
}

export interface FormatValueOptions {
  rawValue: number;
  min: number;
  max: number;
  type: WarSliderValueType;
  displayAs: WarSliderDisplayAs;
  relativeBase: number;
  precision: number;
  locale: string;
  timeZone: string;
  format: string | ((value: number | Date, locale: string) => string) | null;
  stops: readonly NormalizedSliderStop[];
  spoken?: boolean;
  durationUnit?: (unit: 'hour' | 'minute' | 'second', count: number) => string;
}

/** Formats the slider's current value for visual display or screen-reader announcement. */
export function formatSliderValue(options: FormatValueOptions): string {
  const {
    rawValue,
    min,
    max,
    type,
    displayAs,
    relativeBase,
    precision,
    locale,
    timeZone,
    format,
    stops,
    spoken = false,
    durationUnit,
  } = options;

  if (stops.length > 0) {
    const idx = Math.min(stops.length - 1, Math.max(0, Math.round(rawValue)));
    return stops[idx]?.label ?? String(rawValue);
  }

  if (displayAs === 'percentage') {
    const span = max - min;
    const ratio = span <= 0 ? 0 : (rawValue - min) / span;
    try {
      return new Intl.NumberFormat(locale, {
        style: 'percent',
        maximumFractionDigits: Math.min(precision, 2),
      }).format(ratio);
    } catch {
      return `${Math.round(ratio * 100)}%`;
    }
  }

  if (displayAs === 'relative') {
    const delta = Number((rawValue - relativeBase).toFixed(precision));
    const normalized = Object.is(delta, -0) ? 0 : delta;
    try {
      return new Intl.NumberFormat(locale, {
        signDisplay: normalized === 0 ? 'auto' : 'always',
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
      }).format(normalized);
    } catch {
      return normalized > 0 ? `+${normalized}` : String(normalized);
    }
  }

  if (typeof format === 'function') {
    try {
      const arg = type === 'date' ? new Date(rawValue) : rawValue;
      const result = format(arg, locale);
      if (typeof result === 'string' && result.length > 0) return result;
    } catch {
      // Fall back to built-in formatting.
    }
  }

  if (type === 'date') {
    const date = new Date(rawValue);
    try {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: spoken ? 'long' : 'medium',
        timeZone: timeZone || 'UTC',
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }

  if (type === 'time') {
    const totalSec = Math.max(0, Math.round(rawValue));
    const date = new Date(Date.UTC(2000, 0, 1, 0, 0, totalSec));
    try {
      return new Intl.DateTimeFormat(locale, {
        timeStyle: totalSec % 60 !== 0 ? 'medium' : 'short',
        timeZone: timeZone || 'UTC',
      }).format(date);
    } catch {
      const h = Math.floor(totalSec / 3600) % 24;
      const m = Math.floor((totalSec % 3600) / 60);
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  if (type === 'duration') {
    const totalSec = Math.max(0, Math.round(rawValue));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;

    if (format === 'clock' && !spoken) {
      if (h > 0) {
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    if (spoken && durationUnit) {
      const parts: string[] = [];
      if (h > 0) parts.push(durationUnit('hour', h));
      if (m > 0) parts.push(durationUnit('minute', m));
      if (s > 0 || parts.length === 0) parts.push(durationUnit('second', s));
      return parts.join(', ');
    }

    const parts: string[] = [];
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    if (s > 0 || parts.length === 0) parts.push(`${s}s`);
    return parts.join(' ');
  }

  try {
    return formatNumber(rawValue, locale, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    });
  } catch {
    return rawValue.toFixed(precision);
  }
}
