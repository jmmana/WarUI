import { formatNumber } from '@warlockcode/warui-core';

export type WarSliderValueType = 'number' | 'date' | 'time' | 'duration';
export type WarSliderDisplayAs = 'value' | 'percentage' | 'relative';
export type WarSliderOrientation = 'horizontal' | 'vertical';
export type WarSliderSize = 'sm' | 'md' | 'lg';
export type WarSliderDensity = 'default' | 'compact' | 'comfortable';
export type WarSliderVariant = 'filled' | 'outlined' | 'minimal';
export type WarSliderThumbShape = 'circle' | 'square' | 'pill' | 'diamond' | 'bar';
export type WarSliderLabelPosition = 'top' | 'bottom' | 'start' | 'end';
export type WarSliderShape = 'linear' | 'arc' | 'circle';
export type WarSliderPopoverPlacement = 'bottom' | 'top' | 'start' | 'end';
export type WarSliderTrackImagePreset = 'hue' | 'opacity' | 'checkerboard';
export type WarSliderTouchAction = 'auto' | 'pan-y' | 'pan-x' | 'none';
export type WarSliderWheelModifier = 'none' | 'shift' | 'alt' | 'ctrl' | 'meta';
export type WarSliderValueBubble = 'auto' | 'always' | 'never';
export type WarSliderStepMode = 'normal' | 'fine' | 'coarse';
export type WarSliderScale = 'linear' | 'log' | 'power' | 'custom';
export type WarSliderGradient =
  | 'none'
  | 'temperature'
  | 'spectrum'
  | 'semantic'
  | 'accent';
export type WarSliderFillMode = 'start' | 'origin' | 'none';
export type WarSliderZoneTone =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';
export type WarSliderMarkerKind = 'default' | 'recommended' | 'reference';
export type WarSliderAxis = 'none' | 'number' | 'date' | 'time' | 'datetime';
export type WarSliderReadoutPosition =
  | 'none'
  | 'start'
  | 'end'
  | 'top'
  | 'bottom';
export type WarSliderTickPosition = 'below' | 'above';
export type WarSliderNotation =
  | 'standard'
  | 'compact'
  | 'scientific'
  | 'engineering';
export type WarSliderKeyAction =
  | 'increment'
  | 'decrement'
  | 'pageUp'
  | 'pageDown'
  | 'min'
  | 'max';
export type WarSliderKeymap = Partial<Record<string, WarSliderKeyAction>>;

export interface WarSliderScaleFn {
  toPosition: (value: number, min: number, max: number) => number;
  fromPosition: (position: number, min: number, max: number) => number;
}

export interface WarSliderZone {
  from: number | string | Date;
  to: number | string | Date;
  label?: string;
  tone?: WarSliderZoneTone;
}

export interface NormalizedSliderZone {
  from: number;
  to: number;
  label: string;
  tone: WarSliderZoneTone;
}

export interface WarSliderMarker {
  value: number | string | Date;
  label?: string;
  snap?: boolean;
  kind?: WarSliderMarkerKind;
}

export interface NormalizedSliderMarker {
  rawValue: number;
  label: string;
  snap: boolean;
  kind: WarSliderMarkerKind;
}

export interface WarSliderTick {
  rawValue: number;
  percent: number;
  major: boolean;
  label: string;
  showLabel: boolean;
}

export interface WarSliderPreviewItem {
  label?: string;
  value?: number;
  image?: string;
}

/** Lit attribute converter for `ticks` (boolean or numeric interval). */
export const ticksConverter = {
  fromAttribute: (value: string | null): number | boolean | null => {
    if (value === null) return null;
    const trimmed = value.trim().toLowerCase();
    if (trimmed === '' || trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    const num = Number(trimmed);
    return Number.isFinite(num) && num > 0 ? num : null;
  },
  toAttribute: (value: number | boolean | null): string | null => {
    if (value === null || value === false) return null;
    if (value === true) return '';
    return String(value);
  },
};

export interface WarSliderMark {
  value: number | string | Date;
  label?: string;
}

export interface NormalizedSliderMark {
  rawValue: number;
  label: string;
}

export const DEFAULT_SLIDER_KEYMAP: Readonly<Record<string, WarSliderKeyAction>> = {
  ArrowRight: 'increment',
  ArrowLeft: 'decrement',
  ArrowUp: 'increment',
  ArrowDown: 'decrement',
  PageUp: 'pageUp',
  PageDown: 'pageDown',
  Home: 'min',
  End: 'max',
};

/** Lit attribute converter for boolean properties that default to `true`. */
export const defaultTrueConverter = {
  fromAttribute: (value: string | null): boolean =>
    value === null ? true : value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? null : 'false'),
};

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

/** Converts a numeric value to its normalized position (0..1) using linear, log, power, or custom scale. */
export function valueToRatio(
  value: number,
  min: number,
  max: number,
  scale: WarSliderScale = 'linear',
  exponent = 2,
  scaleFn?: WarSliderScaleFn | null,
): number {
  const span = max - min;
  if (span <= 0) return 0;
  const clamped = Math.min(max, Math.max(min, value));

  if (scale === 'custom' && scaleFn && typeof scaleFn.toPosition === 'function') {
    try {
      const r = scaleFn.toPosition(clamped, min, max);
      if (Number.isFinite(r)) return Math.min(1, Math.max(0, r));
    } catch {
      // Fall back to linear.
    }
  }

  if (scale === 'log') {
    if (min > 0 && max > min) {
      const ratio = Math.log(clamped / min) / Math.log(max / min);
      return Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
    }
    // Safe shifted-log when min <= 0 so zero/negative ranges stay valid.
    const denom = Math.log10(1 + span);
    if (denom <= 0) return 0;
    const ratio = Math.log10(1 + (clamped - min)) / denom;
    return Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  }

  if (scale === 'power') {
    const exp = Number.isFinite(exponent) && exponent > 0 ? exponent : 2;
    const norm = (clamped - min) / span;
    const ratio = Math.pow(norm, 1 / exp);
    return Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  }

  return Math.min(1, Math.max(0, (clamped - min) / span));
}

/** Converts a normalized position (0..1) back to a numeric value using linear, log, power, or custom scale. */
export function ratioToValue(
  ratio: number,
  min: number,
  max: number,
  scale: WarSliderScale = 'linear',
  exponent = 2,
  scaleFn?: WarSliderScaleFn | null,
): number {
  const span = max - min;
  if (span <= 0) return min;
  const r = Math.min(1, Math.max(0, ratio));

  if (scale === 'custom' && scaleFn && typeof scaleFn.fromPosition === 'function') {
    try {
      const v = scaleFn.fromPosition(r, min, max);
      if (Number.isFinite(v)) return Math.min(max, Math.max(min, v));
    } catch {
      // Fall back to linear.
    }
  }

  if (scale === 'log') {
    if (min > 0 && max > min) {
      const val = min * Math.pow(max / min, r);
      return Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
    }
    const val = min + (Math.pow(10, r * Math.log10(1 + span)) - 1);
    return Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
  }

  if (scale === 'power') {
    const exp = Number.isFinite(exponent) && exponent > 0 ? exponent : 2;
    const val = min + Math.pow(r, exp) * span;
    return Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
  }

  return min + r * span;
}

/** Converts a numeric value to its percentage (0..100) using the active scale. */
export function scaledValueToPercent(
  value: number,
  min: number,
  max: number,
  scale: WarSliderScale = 'linear',
  exponent = 2,
  scaleFn?: WarSliderScaleFn | null,
): number {
  return valueToRatio(value, min, max, scale, exponent, scaleFn) * 100;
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
  unit?: string;
  currency?: string;
  notation?: WarSliderNotation;
  axis?: WarSliderAxis;
  stops: readonly NormalizedSliderStop[];
  spoken?: boolean;
  durationUnit?: (unit: 'hour' | 'minute' | 'second', count: number) => string;
}

function appendUnitSymbol(formattedNumber: string, unit: string): string {
  if (!unit) return formattedNumber;
  if (unit.startsWith('%') || unit.startsWith('°')) {
    return `${formattedNumber}${unit}`;
  }
  return `${formattedNumber} ${unit}`;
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
    unit = '',
    currency = 'USD',
    notation = 'standard',
    axis = 'none',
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
      const formattedDelta = new Intl.NumberFormat(locale, {
        signDisplay: normalized === 0 ? 'auto' : 'always',
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
      }).format(normalized);
      return unit ? appendUnitSymbol(formattedDelta, unit) : formattedDelta;
    } catch {
      const fallback = normalized > 0 ? `+${normalized}` : String(normalized);
      return unit ? appendUnitSymbol(fallback, unit) : fallback;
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
    const tz = timeZone || 'UTC';
    try {
      if (axis === 'datetime') {
        return new Intl.DateTimeFormat(locale, {
          dateStyle: spoken ? 'full' : 'medium',
          timeStyle: spoken ? 'long' : 'short',
          timeZone: tz,
        }).format(date);
      }
      if (spoken && axis === 'date') {
        const dateStr = new Intl.DateTimeFormat(locale, {
          dateStyle: 'full',
          timeZone: tz,
        }).format(date);
        return `${dateStr} (${tz})`;
      }
      return new Intl.DateTimeFormat(locale, {
        dateStyle: spoken ? 'long' : 'medium',
        timeZone: tz,
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }

  if (type === 'time') {
    const totalSec = Math.max(0, Math.round(rawValue));
    const date = new Date(Date.UTC(2000, 0, 1, 0, 0, totalSec));
    const tz = timeZone || 'UTC';
    try {
      const timeStr = new Intl.DateTimeFormat(locale, {
        timeStyle: totalSec % 60 !== 0 ? 'medium' : 'short',
        timeZone: tz,
      }).format(date);
      return spoken && axis === 'time' ? `${timeStr} (${tz})` : timeStr;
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

  // Numeric formatting: currency, percent, compact, unit, or decimal.
  const formatStr = typeof format === 'string' ? format.trim() : '';
  const effectiveNotation: WarSliderNotation =
    formatStr === 'compact' ? 'compact' : notation;

  if (formatStr === 'currency' || formatStr.startsWith('currency:')) {
    const currCode = formatStr.includes(':')
      ? formatStr.split(':')[1]?.trim().toUpperCase() || currency || 'USD'
      : currency || 'USD';
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currCode,
        currencyDisplay: spoken ? 'name' : 'symbol',
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
      }).format(rawValue);
    } catch {
      return `${currCode} ${rawValue.toFixed(precision)}`;
    }
  }

  if (formatStr === 'percent') {
    const ratio = max > 1 || min < 0 ? rawValue / 100 : rawValue;
    try {
      return new Intl.NumberFormat(locale, {
        style: 'percent',
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
      }).format(ratio);
    } catch {
      return `${(ratio * 100).toFixed(precision)}%`;
    }
  }

  const trimmedUnit = unit.trim();
  if (trimmedUnit) {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: trimmedUnit,
        unitDisplay: spoken ? 'long' : 'short',
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
      }).format(rawValue);
    } catch {
      // Custom unit symbol not in Intl unit list (e.g. "dB", "Hz", "px").
      try {
        const numText = new Intl.NumberFormat(locale, {
          notation: effectiveNotation,
          minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
          maximumFractionDigits:
            effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
        }).format(rawValue);
        return appendUnitSymbol(numText, trimmedUnit);
      } catch {
        return appendUnitSymbol(rawValue.toFixed(precision), trimmedUnit);
      }
    }
  }

  if (effectiveNotation !== 'standard') {
    try {
      return new Intl.NumberFormat(locale, {
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
      }).format(rawValue);
    } catch {
      return rawValue.toFixed(precision);
    }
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

/** Normalizes mark entries into sorted numeric positions within `[min, max]`. */
export function normalizeMarks(
  marks: ReadonlyArray<number | WarSliderMark> | null | undefined,
  parseInput: (input: number | string | Date) => number | null,
  min: number,
  max: number,
): NormalizedSliderMark[] {
  if (!marks || !Array.isArray(marks) || marks.length === 0) return [];
  const resolved: NormalizedSliderMark[] = [];
  for (const item of marks as readonly (number | WarSliderMark)[]) {
    const raw =
      typeof item === 'number'
        ? item
        : item && typeof item === 'object'
          ? parseInput(item.value)
          : null;
    if (raw === null || !Number.isFinite(raw)) continue;
    if (raw < min || raw > max) continue;
    const label =
      typeof item === 'object' && item && typeof item.label === 'string'
        ? item.label
        : '';
    resolved.push({ rawValue: raw, label });
  }
  resolved.sort((a, b) => a.rawValue - b.rawValue);
  return resolved;
}

/** Pulls a raw numeric value onto the nearest magnet target within `radius`. */
export function applyMagnetSnap(
  raw: number,
  targets: readonly NormalizedSliderMark[],
  radius: number,
): { value: number; snapped: boolean; target: NormalizedSliderMark | null } {
  if (targets.length === 0 || !Number.isFinite(radius) || radius <= 0) {
    return { value: raw, snapped: false, target: null };
  }
  let nearest: NormalizedSliderMark | null = null;
  let nearestDist = Infinity;
  for (const target of targets) {
    const dist = Math.abs(raw - target.rawValue);
    if (dist <= radius && dist < nearestDist) {
      nearestDist = dist;
      nearest = target;
    }
  }
  if (!nearest) return { value: raw, snapped: false, target: null };
  return { value: nearest.rawValue, snapped: true, target: nearest };
}

/** Resolves the fine step size used with fine modifiers and precision drags. */
export function resolveFineStep(
  fineStepInput: number | null | undefined,
  baseStep: number,
  type: WarSliderValueType,
  stopCount: number,
): number {
  if (stopCount > 0) return 1;
  if (
    typeof fineStepInput === 'number' &&
    Number.isFinite(fineStepInput) &&
    fineStepInput > 0
  ) {
    return fineStepInput;
  }
  if (type === 'number') {
    const scaled = baseStep / 10;
    const places = Math.min(10, decimalPlaces(baseStep) + 1);
    return Number(scaled.toFixed(places));
  }
  return Math.max(1, Math.round(baseStep / 10));
}

/** Resolves the coarse step size used with coarse modifiers and PageUp/PageDown. */
export function resolveCoarseStep(
  coarseStepInput: number | null | undefined,
  baseStep: number,
  span: number,
  stopCount: number,
): number {
  if (
    typeof coarseStepInput === 'number' &&
    Number.isFinite(coarseStepInput) &&
    coarseStepInput > 0
  ) {
    return coarseStepInput;
  }
  if (stopCount > 0) return 1;
  if (span <= 0) return baseStep;
  return Math.min(span, baseStep * 10);
}

/** Resolves a key press to a slider action, accounting for custom keymap, orientation, and reversal. */
export function resolveKeyAction(
  key: string,
  customKeymap: Readonly<Record<string, string>> | null | undefined,
  vertical: boolean,
  visuallyReversed: boolean,
): WarSliderKeyAction | null {
  const mapped = customKeymap?.[key];
  const validMapped =
    mapped === 'increment' ||
    mapped === 'decrement' ||
    mapped === 'pageUp' ||
    mapped === 'pageDown' ||
    mapped === 'min' ||
    mapped === 'max'
      ? mapped
      : null;

  if (validMapped) return validMapped;

  switch (key) {
    case 'ArrowRight':
      return !vertical && visuallyReversed ? 'decrement' : 'increment';
    case 'ArrowLeft':
      return !vertical && visuallyReversed ? 'increment' : 'decrement';
    case 'ArrowUp':
      return vertical && visuallyReversed ? 'decrement' : 'increment';
    case 'ArrowDown':
      return vertical && visuallyReversed ? 'increment' : 'decrement';
    case 'PageUp':
      return 'pageUp';
    case 'PageDown':
      return 'pageDown';
    case 'Home':
      return 'min';
    case 'End':
      return 'max';
    default:
      return null;
  }
}

/** Checks whether the required modifier key is held on a wheel event. */
export function matchesWheelModifier(
  event: Pick<WheelEvent, 'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey'>,
  modifier: WarSliderWheelModifier,
): boolean {
  switch (modifier) {
    case 'none':
      return true;
    case 'shift':
      return event.shiftKey;
    case 'alt':
      return event.altKey;
    case 'ctrl':
      return event.ctrlKey;
    case 'meta':
      return event.metaKey;
    default:
      return false;
  }
}

/** Converts wheel deltaX/deltaY across pixel, line, and page deltaMode into normalized units. */
export function normalizeWheelDelta(
  event: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode'>,
  visuallyReversed: boolean,
): number {
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
  const dy = -event.deltaY * scale;
  const dx = (visuallyReversed ? -event.deltaX : event.deltaX) * scale;
  return Math.abs(dy) >= Math.abs(dx) ? dy : dx;
}

/** Interpolates `{value}`, `{raw}`, `{percent}`, `{min}`, `{max}`, and `{zone}` placeholders in a template. */
export function applyValueTemplate(
  template: string,
  vars: {
    value: string;
    raw?: number;
    percent?: string;
    min?: string;
    max?: string;
    zone?: string;
  },
): string {
  return template
    .replace(/\{value\}/g, vars.value)
    .replace(/\{raw\}/g, vars.raw !== undefined ? String(vars.raw) : vars.value)
    .replace(/\{percent\}/g, vars.percent ?? '')
    .replace(/\{min\}/g, vars.min ?? '')
    .replace(/\{max\}/g, vars.max ?? '')
    .replace(/\{zone\}/g, vars.zone ?? '');
}

export interface ComputeTicksOptions {
  ticks: number | boolean | null;
  minorTicks: number;
  min: number;
  max: number;
  step: number;
  scale: WarSliderScale;
  scaleExponent: number;
  scaleFn?: WarSliderScaleFn | null;
  axis: WarSliderAxis;
  type: WarSliderValueType;
  locale: string;
  timeZone: string;
  trackWidth: number;
  formatTick: (raw: number) => string;
  tickFormat?: ((value: number | Date, locale: string) => string) | null;
}

function formatAxisTick(
  raw: number,
  axis: WarSliderAxis,
  span: number,
  locale: string,
  timeZone: string,
): string {
  const tz = timeZone || 'UTC';
  if (axis === 'time') {
    const totalSec = Math.max(0, Math.round(raw));
    const d = new Date(Date.UTC(2000, 0, 1, 0, 0, totalSec));
    try {
      return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: tz,
      }).format(d);
    } catch {
      const h = Math.floor(totalSec / 3600) % 24;
      const m = Math.floor((totalSec % 3600) / 60);
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  const d = new Date(raw);
  try {
    if (axis === 'datetime' && span <= MS_PER_DAY * 2) {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: tz,
      }).format(d);
    }
    if (span >= MS_PER_DAY * 365 * 2) {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        timeZone: tz,
      }).format(d);
    }
    if (span >= MS_PER_DAY * 60) {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        year: span >= MS_PER_DAY * 300 ? 'numeric' : undefined,
        timeZone: tz,
      }).format(d);
    }
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      timeZone: tz,
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function generateDateAxisValues(min: number, max: number): number[] {
  const span = max - min;
  if (span <= 0) return [min];

  // Multi-year spans: Jan 1 of each year.
  if (span >= MS_PER_DAY * 365 * 2) {
    const startYear = new Date(min).getUTCFullYear();
    const endYear = new Date(max).getUTCFullYear();
    const yearSpan = Math.max(1, endYear - startYear);
    const stride = yearSpan > 10 ? Math.ceil(yearSpan / 6) : 1;
    const out: number[] = [];
    for (let y = startYear; y <= endYear; y += stride) {
      const ts = Date.UTC(y, 0, 1);
      if (ts >= min && ts <= max) out.push(ts);
    }
    if (out.length === 0 || out[0]! > min) out.unshift(min);
    if (out[out.length - 1]! < max) out.push(max);
    return out;
  }

  // Multi-month spans (>= 60 days): 1st of each month (respects leap days & month lengths).
  if (span >= MS_PER_DAY * 60) {
    const start = new Date(min);
    let year = start.getUTCFullYear();
    let month = start.getUTCMonth();
    const out: number[] = [];
    let guard = 0;
    while (guard < 48) {
      guard += 1;
      const ts = Date.UTC(year, month, 1);
      if (ts > max) break;
      if (ts >= min) out.push(ts);
      month += 1;
      if (month >= 12) {
        month = 0;
        year += 1;
      }
    }
    if (out.length === 0 || out[0]! > min) out.unshift(min);
    if (out[out.length - 1]! < max) out.push(max);
    return out;
  }

  // Multi-week spans (>= 14 days): weekly marks (7 days).
  if (span >= MS_PER_DAY * 14) {
    const out: number[] = [];
    const weekMs = MS_PER_DAY * 7;
    for (let ts = min; ts <= max + 1; ts += weekMs) {
      out.push(Math.min(max, ts));
      if (ts >= max) break;
    }
    if (out[out.length - 1]! < max) out.push(max);
    return out;
  }

  // Day-level spans (>= 2 days): daily marks.
  if (span >= MS_PER_DAY * 2) {
    const out: number[] = [];
    for (let ts = min; ts <= max + 1; ts += MS_PER_DAY) {
      out.push(Math.min(max, ts));
      if (ts >= max) break;
    }
    if (out[out.length - 1]! < max) out.push(max);
    return out;
  }

  // Sub-2-day spans: 4-hour or 6-hour marks.
  const hourMs = 3_600_000;
  const interval = span > MS_PER_DAY ? hourMs * 6 : hourMs * 4;
  const out: number[] = [];
  for (let ts = min; ts <= max + 1; ts += interval) {
    out.push(Math.min(max, ts));
    if (ts >= max) break;
  }
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}

function generateTimeAxisValues(min: number, max: number): number[] {
  const span = max - min;
  if (span <= 0) return [min];
  let interval = 3600 * 6; // 6h
  if (span <= 3600) interval = 900; // 15m
  else if (span <= 3600 * 3) interval = 1800; // 30m
  else if (span <= 3600 * 8) interval = 3600; // 1h
  else if (span <= 3600 * 16) interval = 3600 * 2; // 2h
  else if (span <= 3600 * 24) interval = 3600 * 4; // 4h

  const out: number[] = [];
  const first = Math.ceil(min / interval) * interval;
  if (first > min) out.push(min);
  for (let v = first; v <= max; v += interval) {
    out.push(v);
    if (out.length > 60) break;
  }
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}

/** Generates major and minor ticks with automatic label thinning on narrow tracks. */
export function computeTicks(options: ComputeTicksOptions): WarSliderTick[] {
  const {
    ticks,
    minorTicks,
    min,
    max,
    step,
    scale,
    scaleExponent,
    scaleFn,
    axis,
    type,
    locale,
    timeZone,
    trackWidth,
    formatTick,
    tickFormat,
  } = options;

  const isDateTimeAxis =
    axis === 'date' || axis === 'time' || axis === 'datetime';
  const enabled =
    (ticks !== null && ticks !== false && ticks !== 0) || isDateTimeAxis;
  if (!enabled || max <= min) return [];

  const span = max - min;
  let majorValues: number[] = [];

  if (typeof ticks === 'number' && Number.isFinite(ticks) && ticks > 0) {
    const maxCount = 200;
    const count = Math.min(maxCount, Math.floor(span / ticks));
    for (let i = 0; i <= count; i += 1) {
      const val = Number((min + i * ticks).toFixed(8));
      if (val <= max + 1e-9) majorValues.push(Math.min(max, val));
    }
    if (
      majorValues.length === 0 ||
      Math.abs(majorValues[majorValues.length - 1]! - max) > 1e-6
    ) {
      majorValues.push(max);
    }
  } else if (isDateTimeAxis) {
    majorValues =
      axis === 'time'
        ? generateTimeAxisValues(min, max)
        : generateDateAxisValues(min, max);
  } else if (scale === 'log' && min > 0 && max > min) {
    const minExp = Math.floor(Math.log10(min));
    const maxExp = Math.ceil(Math.log10(max));
    const set = new Set<number>();
    set.add(min);
    for (let exp = minExp; exp <= maxExp; exp += 1) {
      const val = Math.pow(10, exp);
      if (val > min && val < max) set.add(val);
    }
    set.add(max);
    majorValues = Array.from(set).sort((a, b) => a - b);
  } else if (scale !== 'linear') {
    const count = 4;
    for (let i = 0; i <= count; i += 1) {
      const r = i / count;
      majorValues.push(
        ratioToValue(r, min, max, scale, scaleExponent, scaleFn),
      );
    }
  } else {
    // Auto interval: target ~5 major ticks aligned to nice steps.
    const rawInterval = span / 5;
    const effective =
      step > 0 && span / step <= 10 ? step : Math.max(step, rawInterval);
    const count = Math.min(20, Math.max(1, Math.round(span / effective)));
    for (let i = 0; i <= count; i += 1) {
      const val = i === count ? max : Number((min + (span * i) / count).toFixed(8));
      majorValues.push(val);
    }
  }

  // Deduplicate closely spaced major values.
  const dedupedMajor: number[] = [];
  for (const val of majorValues) {
    const prev = dedupedMajor[dedupedMajor.length - 1];
    if (prev === undefined || Math.abs(val - prev) > 1e-9) {
      dedupedMajor.push(val);
    }
  }

  const effectiveWidth = trackWidth > 0 ? trackWidth : 320;
  const maxVisibleLabels = Math.max(2, Math.floor(effectiveWidth / 56));
  const labelStride =
    dedupedMajor.length > maxVisibleLabels
      ? Math.ceil((dedupedMajor.length - 1) / (maxVisibleLabels - 1))
      : 1;

  const formatOne = (raw: number): string => {
    if (typeof tickFormat === 'function') {
      try {
        const arg = type === 'date' || axis === 'date' || axis === 'datetime' ? new Date(raw) : raw;
        const custom = tickFormat(arg, locale);
        if (typeof custom === 'string') return custom;
      } catch {
        // Fallback below.
      }
    }
    if (isDateTimeAxis) {
      return formatAxisTick(raw, axis, span, locale, timeZone);
    }
    return formatTick(raw);
  };

  const result: WarSliderTick[] = [];
  const minorCount =
    Number.isInteger(minorTicks) && minorTicks > 0 ? Math.min(minorTicks, 10) : 0;

  for (let i = 0; i < dedupedMajor.length; i += 1) {
    const raw = dedupedMajor[i]!;
    const pct = scaledValueToPercent(raw, min, max, scale, scaleExponent, scaleFn);
    const isLast = i === dedupedMajor.length - 1;
    const showLabel = i % labelStride === 0 || isLast;
    result.push({
      rawValue: raw,
      percent: pct,
      major: true,
      label: formatOne(raw),
      showLabel,
    });

    if (minorCount > 0 && i < dedupedMajor.length - 1) {
      const nextRaw = dedupedMajor[i + 1]!;
      const nextPct = scaledValueToPercent(
        nextRaw,
        min,
        max,
        scale,
        scaleExponent,
        scaleFn,
      );
      for (let m = 1; m <= minorCount; m += 1) {
        const frac = m / (minorCount + 1);
        const mPct = pct + (nextPct - pct) * frac;
        const mRaw = ratioToValue(
          mPct / 100,
          min,
          max,
          scale,
          scaleExponent,
          scaleFn,
        );
        result.push({
          rawValue: mRaw,
          percent: mPct,
          major: false,
          label: '',
          showLabel: false,
        });
      }
    }
  }

  return result;
}

/** Normalizes threshold zones, clamping to `[min, max]` and sorting by start value. */
export function normalizeZones(
  zones: ReadonlyArray<WarSliderZone> | null | undefined,
  parseInput: (input: number | string | Date) => number | null,
  min: number,
  max: number,
): NormalizedSliderZone[] {
  if (!Array.isArray(zones) || zones.length === 0 || max <= min) return [];
  const validTones = new Set<WarSliderZoneTone>([
    'neutral',
    'info',
    'success',
    'warning',
    'danger',
  ]);
  const out: NormalizedSliderZone[] = [];
  for (const item of zones as readonly WarSliderZone[]) {
    if (!item || typeof item !== 'object') continue;
    const rawFrom = parseInput(item.from);
    const rawTo = parseInput(item.to);
    if (rawFrom === null || rawTo === null) continue;
    const lo = Math.min(rawFrom, rawTo);
    const hi = Math.max(rawFrom, rawTo);
    const clampedFrom = Math.min(max, Math.max(min, lo));
    const clampedTo = Math.min(max, Math.max(min, hi));
    if (clampedTo <= clampedFrom) continue;
    const tone: WarSliderZoneTone =
      item.tone && validTones.has(item.tone) ? item.tone : 'neutral';
    out.push({
      from: clampedFrom,
      to: clampedTo,
      label: typeof item.label === 'string' ? item.label : '',
      tone,
    });
  }
  out.sort((a, b) => a.from - b.from || a.to - b.to);
  return out;
}

/** Returns the zone containing `rawValue`, or `null` if none match. */
export function findActiveZone(
  rawValue: number,
  zones: readonly NormalizedSliderZone[],
): NormalizedSliderZone | null {
  let match: NormalizedSliderZone | null = null;
  for (const z of zones) {
    if (rawValue >= z.from && rawValue <= z.to) {
      match = z;
    }
  }
  return match;
}

/** Normalizes reference markers within `[min, max]`. */
export function normalizeMarkers(
  markers: ReadonlyArray<WarSliderMarker> | null | undefined,
  parseInput: (input: number | string | Date) => number | null,
  min: number,
  max: number,
): NormalizedSliderMarker[] {
  if (!Array.isArray(markers) || markers.length === 0) return [];
  const out: NormalizedSliderMarker[] = [];
  for (const item of markers as readonly WarSliderMarker[]) {
    if (!item || typeof item !== 'object') continue;
    const raw = parseInput(item.value);
    if (raw === null || !Number.isFinite(raw)) continue;
    if (raw < min || raw > max) continue;
    const kind: WarSliderMarkerKind =
      item.kind === 'default' ||
      item.kind === 'recommended' ||
      item.kind === 'reference'
        ? item.kind
        : 'reference';
    out.push({
      rawValue: raw,
      label: typeof item.label === 'string' ? item.label : '',
      snap: Boolean(item.snap),
      kind,
    });
  }
  out.sort((a, b) => a.rawValue - b.rawValue);
  return out;
}

/** Normalizes histogram bins into 0..1 heights with peak index metadata. */
export function normalizeHistogram(
  data: ReadonlyArray<number> | null | undefined,
): { heights: number[]; maxVal: number; peakIndex: number } {
  if (!Array.isArray(data) || data.length === 0) {
    return { heights: [], maxVal: 0, peakIndex: -1 };
  }
  const clean = (data as readonly number[]).map((n) =>
    Number.isFinite(n) && n > 0 ? n : 0,
  );
  let maxVal = 0;
  let peakIndex = 0;
  for (let i = 0; i < clean.length; i += 1) {
    if (clean[i]! > maxVal) {
      maxVal = clean[i]!;
      peakIndex = i;
    }
  }
  const heights = clean.map((v) => (maxVal > 0 ? v / maxVal : 0));
  return { heights, maxVal, peakIndex };
}

export interface ArcAngleRange {
  startDeg: number;
  endDeg: number;
  sweepDeg: number;
  isFullCircle: boolean;
}

/** Resolves start/end angles (degrees, 0 = 12 o'clock, clockwise positive) for arc or circular sliders. */
export function resolveArcAngles(
  shape: WarSliderShape,
  startAngle: number,
  endAngle: number | null,
): ArcAngleRange {
  const safeStart = Number.isFinite(startAngle) ? startAngle : -135;
  if (shape === 'circle') {
    const startDeg = Number.isFinite(startAngle) ? startAngle : 0;
    const rawEnd =
      endAngle !== null && Number.isFinite(endAngle) ? endAngle : startDeg + 360;
    const sweepDeg = Math.max(15, Math.min(360, Math.abs(rawEnd - startDeg)));
    const endDeg = startDeg + sweepDeg;
    return { startDeg, endDeg, sweepDeg, isFullCircle: sweepDeg >= 359.9 };
  }
  const rawEnd =
    endAngle !== null && Number.isFinite(endAngle) ? endAngle : 135;
  const diff = rawEnd - safeStart;
  const sweepDeg = Math.max(15, Math.min(360, diff > 0 ? diff : 270));
  const endDeg = safeStart + sweepDeg;
  return {
    startDeg: safeStart,
    endDeg,
    sweepDeg,
    isFullCircle: sweepDeg >= 359.9,
  };
}

/** Converts compass degrees (0 = top, clockwise positive) to SVG Cartesian coordinates. */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/** Builds an SVG arc path from `startDeg` to `endDeg` (clockwise). */
export function describeArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  const sweep = endDeg - startDeg;
  if (Math.abs(sweep) < 0.01) return '';
  if (Math.abs(sweep) >= 359.9) {
    const midDeg = startDeg + 180;
    const p1 = polarToCartesian(cx, cy, radius, startDeg);
    const p2 = polarToCartesian(cx, cy, radius, midDeg);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${radius} ${radius} 0 1 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} A ${radius} ${radius} 0 1 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArc = Math.abs(sweep) > 180 ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} ${sweepFlag} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/** Maps a pointer coordinate onto `[0, 1]` along an arc/circle bounding box. */
export function pointerToArcRatio(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  startDeg: number,
  endDeg: number,
  reversed: boolean,
): number {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const sweep = Math.max(1, endDeg - startDeg);

  // Normalize angle relative to startDeg into [0, 360).
  const rel = (((rawDeg - startDeg) % 360) + 360) % 360;
  let ratio: number;
  if (sweep >= 359.9) {
    ratio = rel / 360;
  } else if (rel <= sweep) {
    ratio = rel / sweep;
  } else {
    // Inside the dead zone between endDeg and startDeg + 360: clamp to nearest endpoint.
    const deadZone = 360 - sweep;
    const distFromEnd = rel - sweep;
    ratio = distFromEnd < deadZone / 2 ? 1 : 0;
  }
  const clamped = Math.max(0, Math.min(1, ratio));
  return reversed ? 1 - clamped : clamped;
}

export interface ParsedTrackImage {
  kind: 'none' | 'hue' | 'opacity' | 'checkerboard' | 'url';
  url: string;
}

/** Classifies a `trackImage` attribute into a built-in preset or safe image URL. */
export function parseTrackImage(trackImage: string): ParsedTrackImage {
  const trimmed = (trackImage || '').trim();
  if (!trimmed) return { kind: 'none', url: '' };
  const lower = trimmed.toLowerCase();
  if (lower === 'hue' || lower === 'spectrum') {
    return { kind: 'hue', url: '' };
  }
  if (lower === 'opacity' || lower === 'alpha') {
    return { kind: 'opacity', url: '' };
  }
  if (lower === 'checkerboard') {
    return { kind: 'checkerboard', url: '' };
  }
  const urlMatch = /^url\(\s*['"]?([^'")]+)['"]?\s*\)$/i.exec(trimmed);
  const candidate = urlMatch ? urlMatch[1]!.trim() : trimmed;
  if (
    /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i.test(candidate) &&
    !/["'()]/.test(candidate)
  ) {
    return { kind: 'url', url: candidate };
  }
  return { kind: 'none', url: '' };
}

// --- Area 05: Forms, validation, presets, warnings, linked constraints, persistence, stats ---

export type WarSliderSubmitAs = 'string' | 'number' | 'percentage' | 'json';

export type WarSliderValidateOn =
  | 'blur'
  | 'change'
  | 'input'
  | 'submit'
  | 'always';

export type WarSliderCommitOn = 'change' | 'release' | 'immediate';

export type WarSliderValidationSeverity = 'error' | 'warning';

export interface WarSliderValidationResult {
  valid: boolean;
  message?: string;
  severity?: WarSliderValidationSeverity;
}

export interface WarSliderPreset {
  label: string;
  value: number | string | Date;
  description?: string;
  disabled?: boolean;
}

export interface WarSliderWarnRange {
  min?: number;
  max?: number;
}

export type WarSliderPersistStorage = 'local' | 'session' | 'none';

export interface WarSliderStats {
  interactions: number;
  changes: number;
  drags: number;
  keyPresses: number;
  wheelSteps: number;
  buttonClicks: number;
  presetSelections: number;
  resets: number;
  minValue: number | null;
  maxValue: number | null;
  lastValue: number | null;
  lastInteractionAt: number | null;
}

/** Attribute converter for `warn`: boolean presence, `'false'`, or numeric threshold. */
export const warnConverter = {
  fromAttribute(value: string | null): boolean | number {
    if (value === null) return false;
    const trimmed = value.trim().toLowerCase();
    if (trimmed === '' || trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : true;
  },
  toAttribute(value: unknown): string | null {
    if (value === true) return '';
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
    return null;
  },
};

export interface WarnEvaluation {
  active: boolean;
  message: string;
}

/** Evaluates a `warn` prop against the current slider value. */
export function evaluateWarnCondition(
  warn:
    | boolean
    | number
    | WarSliderWarnRange
    | ((
        value: number | string | Date,
        rawValue: number,
      ) => boolean | string | null | undefined)
    | null
    | undefined,
  externalValue: number | string | Date,
  rawValue: number,
  defaultMessage: string,
): WarnEvaluation {
  if (warn === null || warn === undefined || warn === false) {
    return { active: false, message: '' };
  }
  if (warn === true) {
    return { active: true, message: defaultMessage };
  }
  if (typeof warn === 'number') {
    if (Number.isFinite(warn) && rawValue >= warn) {
      return { active: true, message: defaultMessage };
    }
    return { active: false, message: '' };
  }
  if (typeof warn === 'function') {
    try {
      const result = warn(externalValue, rawValue);
      if (typeof result === 'string' && result.trim().length > 0) {
        return { active: true, message: result.trim() };
      }
      if (result === true) {
        return { active: true, message: defaultMessage };
      }
    } catch {
      return { active: false, message: '' };
    }
    return { active: false, message: '' };
  }
  if (typeof warn === 'object') {
    const belowMin =
      typeof warn.min === 'number' &&
      Number.isFinite(warn.min) &&
      rawValue < warn.min;
    const aboveMax =
      typeof warn.max === 'number' &&
      Number.isFinite(warn.max) &&
      rawValue > warn.max;
    if (belowMin || aboveMax) {
      return { active: true, message: defaultMessage };
    }
  }
  return { active: false, message: '' };
}

export interface LinkedPeerSpec {
  value: number;
  min: number;
  max: number;
  step: number;
  precision: number;
  locked: boolean;
}

export interface LinkedRebalanceResult {
  /** Adjusted value for the active slider (may be clamped if peers cannot absorb the full change). */
  activeValue: number;
  /** New values for peers in the same order as input. */
  peerValues: number[];
  /** True if the active slider was constrained by peer bounds or locks. */
  constrained: boolean;
}

/**
 * Rebalances a group of linked sliders so that `activeValue + sum(peerValues) === total`,
 * respecting each peer's `min`, `max`, `step`, `precision`, and `locked` flags.
 */
export function rebalanceLinkedValues(
  desiredActive: number,
  activeMin: number,
  activeMax: number,
  activeStep: number,
  activePrecision: number,
  peers: readonly LinkedPeerSpec[],
  total: number,
): LinkedRebalanceResult {
  const lockedSum = peers
    .filter((p) => p.locked)
    .reduce((acc, p) => acc + p.value, 0);
  const unlocked = peers.filter((p) => !p.locked);

  const minPeersSum = unlocked.reduce((acc, p) => acc + p.min, 0);
  const maxPeersSum = unlocked.reduce((acc, p) => acc + p.max, 0);

  const allowedActiveMin = Math.max(activeMin, total - lockedSum - maxPeersSum);
  const allowedActiveMax = Math.min(activeMax, total - lockedSum - minPeersSum);

  let activeValue = desiredActive;
  let constrained = false;
  if (allowedActiveMin > allowedActiveMax) {
    activeValue = snapAndClamp(
      desiredActive,
      activeMin,
      activeMax,
      activeStep,
      activePrecision,
    ).value;
    constrained = true;
  } else {
    if (activeValue < allowedActiveMin - 1e-9) {
      activeValue = allowedActiveMin;
      constrained = true;
    } else if (activeValue > allowedActiveMax + 1e-9) {
      activeValue = allowedActiveMax;
      constrained = true;
    }
    activeValue = snapAndClamp(
      activeValue,
      allowedActiveMin,
      allowedActiveMax,
      activeStep,
      activePrecision,
    ).value;
  }

  const peerValues = peers.map((p) => p.value);
  if (unlocked.length === 0) {
    return { activeValue, peerValues, constrained };
  }

  const targetUnlockedSum = total - lockedSum - activeValue;
  const currentUnlockedSum = unlocked.reduce((acc, p) => acc + p.value, 0);
  const delta = targetUnlockedSum - currentUnlockedSum;

  if (Math.abs(delta) < 1e-9) {
    return { activeValue, peerValues, constrained };
  }

  // Iterative water-filling distribution so peers hitting min/max transfer remainder cleanly.
  const unlockedIndices: number[] = [];
  for (let i = 0; i < peers.length; i += 1) {
    if (!peers[i]!.locked) unlockedIndices.push(i);
  }

  const working = peerValues.slice();
  let remaining = delta;
  let activeSet = unlockedIndices.slice();

  for (let iter = 0; iter < unlockedIndices.length + 2; iter += 1) {
    if (Math.abs(remaining) < 1e-9 || activeSet.length === 0) break;
    const weights = activeSet.map((idx) => {
      const p = peers[idx]!;
      return remaining < 0
        ? Math.max(0, working[idx]! - p.min)
        : Math.max(0, p.max - working[idx]!);
    });
    const weightSum = weights.reduce((a, b) => a + b, 0);
    if (weightSum <= 1e-9) break;

    const nextActive: number[] = [];
    let absorbed = 0;
    for (let k = 0; k < activeSet.length; k += 1) {
      const idx = activeSet[k]!;
      const p = peers[idx]!;
      const share = (remaining * weights[k]!) / weightSum;
      const rawNext = working[idx]! + share;
      const clamped = Math.min(p.max, Math.max(p.min, rawNext));
      absorbed += clamped - working[idx]!;
      working[idx] = clamped;
      if (
        (remaining < 0 && clamped > p.min + 1e-9) ||
        (remaining > 0 && clamped < p.max - 1e-9)
      ) {
        nextActive.push(idx);
      }
    }
    remaining -= absorbed;
    activeSet = nextActive;
  }

  // Snap each unlocked peer to its step/precision.
  for (const idx of unlockedIndices) {
    const p = peers[idx]!;
    working[idx] = snapAndClamp(
      working[idx]!,
      p.min,
      p.max,
      p.step,
      p.precision,
    ).value;
  }

  // Fix rounding residual on the last unlocked peer that has headroom.
  const actualSum =
    activeValue + working.reduce((acc, v) => acc + v, 0);
  const residual = Number((total - actualSum).toFixed(6));
  if (Math.abs(residual) > 1e-9) {
    for (let i = unlockedIndices.length - 1; i >= 0; i -= 1) {
      const idx = unlockedIndices[i]!;
      const p = peers[idx]!;
      const candidate = snapAndClamp(
        working[idx]! + residual,
        p.min,
        p.max,
        p.step,
        p.precision,
      ).value;
      if (Math.abs(candidate - working[idx]! - residual) < 1e-6) {
        working[idx] = candidate;
        break;
      }
    }
  }

  return { activeValue, peerValues: working, constrained };
}
