import { normalizeDigits } from '@warlockcode/warui-core';
import {
  getSharedDateTimeFormatter,
  getSharedNumberFormatter,
  type WarSliderDataSummary,
  type WarSliderLazyFeature,
  type WarSliderLazyFeatureStatus,
  type WarSliderPerfMetrics,
} from './slider-reliability.js';
import {
  convertSliderUnit,
  type WarSliderDateFormat,
  type WarSliderNumberFormat,
  type WarSliderUnitSystem,
} from './slider-i18n.js';

export type WarSliderValueType = 'number' | 'date' | 'time' | 'duration';
export type WarSliderDisplayAs = 'value' | 'percentage' | 'relative';
export type WarSliderOrientation = 'horizontal' | 'vertical';
export type WarSliderSize = 'sm' | 'md' | 'lg';
export type WarSliderDensity =
  | 'default'
  | 'compact'
  | 'comfortable'
  | 'spacious';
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
  | 'max'
  | 'reset'
  | 'dismiss'
  | 'tooltip';
export type WarSliderKeymap = Partial<Record<string, WarSliderKeyAction>>;
export type WarSliderAnnounceLevel = 'off' | 'minimal' | 'normal' | 'verbose';
export type WarSliderTextAlternative = 'sr-only' | 'visible' | 'hidden';
export type WarSliderForcedColors = 'auto' | 'active' | 'none';
export type WarSliderMotion = 'auto' | 'reduce' | 'full';
export type WarSliderTouchTargets = 'auto' | 'comfortable' | 'large';

export interface WarSliderKeymapEntry {
  key: string;
  action: string;
  description: string;
}

export interface WarSliderItemSemantics {
  index: number;
  posinset: number;
  setsize: number;
  role: string;
  name: string;
  value: string;
  rawValue: number;
  selected: boolean;
  disabled: boolean;
  hidden: boolean;
}

export type WarSliderAnnouncementCategory =
  | 'value'
  | 'error'
  | 'status'
  | 'custom';

export interface WarSliderAnnouncementEntry {
  category: WarSliderAnnouncementCategory;
  text: string;
}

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
      const trimmed = normalizeDigits(input)
        .replace(/\u2212/g, '-')
        .replace(/\u066B/g, '.')
        .trim();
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
      const trimmed = normalizeDigits(input).trim();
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
      const trimmed = normalizeDigits(input).trim();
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
    const trimmed = normalizeDigits(input).trim();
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
  const trimmed = normalizeDigits(raw)
    .replace(/\u066B/g, '.')
    .replace(/\u066C/g, ',')
    .replace(/\u066A/g, '%')
    .trim();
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
  if (!Number.isFinite(raw)) {
    const safeMin = Number.isFinite(min) ? min : 0;
    return { value: safeMin, clamped: true, bound: 'min' };
  }
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  let bound: 'min' | 'max' | null = null;
  let clamped = raw;
  if (clamped < safeMin) {
    clamped = safeMin;
    bound = 'min';
  } else if (clamped > safeMax) {
    clamped = safeMax;
    bound = 'max';
  }

  const steps = Math.round((clamped - safeMin) / safeStep);
  let snapped = safeMin + steps * safeStep;
  if (snapped < safeMin) snapped = safeMin;
  if (snapped > safeMax) snapped = safeMax;

  const safePrecision = Math.min(10, Math.max(0, Math.floor(precision)));
  const rounded = Number(snapped.toFixed(safePrecision));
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
  precisionExplicit?: boolean;
  locale: string;
  timeZone: string;
  format: string | ((value: number | Date, locale: string) => string) | null;
  numberFormat?: WarSliderNumberFormat;
  dateFormat?: WarSliderDateFormat;
  calendar?: string;
  numberingSystem?: string;
  unit?: string;
  unitSystem?: WarSliderUnitSystem;
  abbreviate?: boolean | number | null;
  currency?: string;
  notation?: WarSliderNotation;
  axis?: WarSliderAxis;
  stops: readonly NormalizedSliderStop[];
  spoken?: boolean;
  durationUnit?: (unit: 'hour' | 'minute' | 'second', count: number) => string;
  nowMs?: number;
}

function appendUnitSymbol(formattedNumber: string, unit: string): string {
  if (!unit) return formattedNumber;
  if (unit.startsWith('%') || unit.startsWith('°')) {
    return `${formattedNumber}${unit}`;
  }
  return `${formattedNumber} ${unit}`;
}

function formatNumSafe(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions,
  numberingSystem?: string,
): string {
  const withNs: Intl.NumberFormatOptions = numberingSystem
    ? { ...options, numberingSystem }
    : options;
  try {
    return getSharedNumberFormatter(locale, withNs).format(value);
  } catch {
    if (numberingSystem) {
      try {
        return getSharedNumberFormatter(locale, options).format(value);
      } catch {
        // Fall through to plain fallback.
      }
    }
    const maxFrac =
      typeof options.maximumFractionDigits === 'number'
        ? options.maximumFractionDigits
        : 0;
    return value.toFixed(Math.min(20, Math.max(0, maxFrac)));
  }
}

function formatRelativeDateMs(
  targetMs: number,
  baseMs: number,
  locale: string,
  spoken: boolean,
  numberingSystem?: string,
): string {
  const diffSec = Math.round((targetMs - baseMs) / 1000);
  const abs = Math.abs(diffSec);
  let unit: Intl.RelativeTimeFormatUnit = 'second';
  let value = diffSec;
  if (abs >= 31536000) {
    unit = 'year';
    value = Math.round(diffSec / 31536000);
  } else if (abs >= 2592000) {
    unit = 'month';
    value = Math.round(diffSec / 2592000);
  } else if (abs >= 604800) {
    unit = 'week';
    value = Math.round(diffSec / 604800);
  } else if (abs >= 86400) {
    unit = 'day';
    value = Math.round(diffSec / 86400);
  } else if (abs >= 3600) {
    unit = 'hour';
    value = Math.round(diffSec / 3600);
  } else if (abs >= 60) {
    unit = 'minute';
    value = Math.round(diffSec / 60);
  }
  const loc = numberingSystem ? `${locale}-u-nu-${numberingSystem}` : locale;
  try {
    return new Intl.RelativeTimeFormat(loc, {
      numeric: 'auto',
      style: spoken ? 'long' : 'short',
    }).format(value, unit);
  } catch {
    try {
      return new Intl.RelativeTimeFormat(locale, {
        numeric: 'auto',
        style: spoken ? 'long' : 'short',
      }).format(value, unit);
    } catch {
      return `${value} ${unit}`;
    }
  }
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
    precisionExplicit = false,
    locale,
    timeZone,
    format,
    numberFormat = null,
    dateFormat = null,
    calendar = '',
    numberingSystem = '',
    unit = '',
    unitSystem = 'auto',
    abbreviate = false,
    currency = '',
    notation = 'standard',
    axis = 'none',
    stops,
    spoken = false,
    durationUnit,
    nowMs,
  } = options;

  const numFormatObj: Intl.NumberFormatOptions =
    numberFormat && typeof numberFormat === 'object' ? numberFormat : {};
  const numFormatPreset =
    typeof numberFormat === 'string' ? numberFormat.trim() : '';
  const ns = numberingSystem.trim();
  const cal = calendar.trim();
  const isAbbr = Boolean(abbreviate) && !spoken;

  if (stops.length > 0) {
    const idx = Math.min(stops.length - 1, Math.max(0, Math.round(rawValue)));
    return stops[idx]?.label ?? String(rawValue);
  }

  if (displayAs === 'percentage') {
    const span = max - min;
    const ratio = span <= 0 ? 0 : (rawValue - min) / span;
    return formatNumSafe(
      ratio,
      locale,
      {
        style: 'percent',
        maximumFractionDigits: Math.min(precision, 2),
        ...numFormatObj,
      },
      ns,
    );
  }

  if (displayAs === 'relative') {
    const delta = Number((rawValue - relativeBase).toFixed(precision));
    const normalized = Object.is(delta, -0) ? 0 : delta;
    const formattedDelta = formatNumSafe(
      normalized,
      locale,
      {
        signDisplay: normalized === 0 ? 'auto' : 'always',
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
        ...numFormatObj,
      },
      ns,
    );
    return unit ? appendUnitSymbol(formattedDelta, unit) : formattedDelta;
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
    if (!Number.isFinite(rawValue)) return '';
    const date = new Date(rawValue);
    if (Number.isNaN(date.getTime())) return '';
    const tz = timeZone || 'UTC';

    if (dateFormat === 'relative') {
      const baseMs = Number.isFinite(relativeBase) && relativeBase !== 0
        ? relativeBase
        : (typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now());
      return formatRelativeDateMs(rawValue, baseMs, locale, spoken, ns);
    }

    const baseDateOpts: Intl.DateTimeFormatOptions = {
      timeZone: tz,
      ...(cal ? { calendar: cal } : {}),
      ...(ns ? { numberingSystem: ns } : {}),
    };

    const formatWithDateFallback = (opts: Intl.DateTimeFormatOptions): string => {
      try {
        return getSharedDateTimeFormatter(locale, {
          ...baseDateOpts,
          ...opts,
        }).format(date);
      } catch {
        try {
          return getSharedDateTimeFormatter(locale, {
            timeZone: tz,
            ...opts,
          }).format(date);
        } catch {
          return date.toISOString().slice(0, 10);
        }
      }
    };

    if (dateFormat && typeof dateFormat === 'object') {
      return formatWithDateFallback(dateFormat);
    }
    if (
      dateFormat === 'short' ||
      dateFormat === 'medium' ||
      dateFormat === 'long' ||
      dateFormat === 'full'
    ) {
      const style = spoken && dateFormat === 'short' ? 'long' : dateFormat;
      if (axis === 'datetime') {
        return formatWithDateFallback({
          dateStyle: style,
          timeStyle: style === 'full' || style === 'long' ? 'long' : 'short',
        });
      }
      return formatWithDateFallback({ dateStyle: style });
    }

    if (axis === 'datetime') {
      return formatWithDateFallback({
        dateStyle: spoken ? 'full' : isAbbr ? 'short' : 'medium',
        timeStyle: spoken ? 'long' : 'short',
      });
    }
    if (spoken && axis === 'date') {
      const dateStr = formatWithDateFallback({ dateStyle: 'full' });
      return `${dateStr} (${tz})`;
    }
    return formatWithDateFallback({
      dateStyle: spoken ? 'long' : isAbbr ? 'short' : 'medium',
    });
  }

  if (type === 'time') {
    const totalSec = Math.max(0, Math.round(rawValue));
    const date = new Date(Date.UTC(2000, 0, 1, 0, 0, totalSec));
    const tz = timeZone || 'UTC';
    const timeStyle =
      dateFormat === 'short' || dateFormat === 'medium' || dateFormat === 'long' || dateFormat === 'full'
        ? dateFormat
        : totalSec % 60 !== 0
          ? 'medium'
          : 'short';
    try {
      const timeStr = getSharedDateTimeFormatter(locale, {
        ...(dateFormat && typeof dateFormat === 'object'
          ? dateFormat
          : { timeStyle }),
        timeZone: tz,
        ...(cal ? { calendar: cal } : {}),
        ...(ns ? { numberingSystem: ns } : {}),
      }).format(date);
      return spoken && axis === 'time' ? `${timeStr} (${tz})` : timeStr;
    } catch {
      try {
        const timeStr = getSharedDateTimeFormatter(locale, {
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
  }

  if (type === 'duration') {
    const totalSec = Math.max(0, Math.round(rawValue));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad2 = (n: number) =>
      formatNumSafe(n, locale, { minimumIntegerDigits: 2, useGrouping: false }, ns);

    if (format === 'clock' && !spoken) {
      if (h > 0) {
        return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
      }
      return `${pad2(m)}:${pad2(s)}`;
    }

    if (spoken && durationUnit) {
      const parts: string[] = [];
      if (h > 0) parts.push(durationUnit('hour', h));
      if (m > 0) parts.push(durationUnit('minute', m));
      if (s > 0 || parts.length === 0) parts.push(durationUnit('second', s));
      return parts.join(', ');
    }

    const fmtInt = (n: number) =>
      formatNumSafe(n, locale, { maximumFractionDigits: 0, useGrouping: false }, ns);
    const parts: string[] = [];
    if (h > 0) parts.push(`${fmtInt(h)}h`);
    if (m > 0) parts.push(`${fmtInt(m)}m`);
    if (s > 0 || parts.length === 0) parts.push(`${fmtInt(s)}s`);
    return parts.join(' ');
  }

  // Numeric formatting: currency, percent, compact, unit, or decimal.
  const formatStr = typeof format === 'string' ? format.trim() : '';
  const effectiveNotation: WarSliderNotation =
    formatStr === 'compact'
      ? 'compact'
      : numFormatPreset === 'compact' ||
          numFormatPreset === 'scientific' ||
          numFormatPreset === 'engineering' ||
          numFormatPreset === 'standard'
        ? numFormatPreset
        : numFormatObj.notation ?? notation;

  const trimmedCurrency = currency.trim().toUpperCase();
  if (
    formatStr === 'currency' ||
    formatStr.startsWith('currency:') ||
    (trimmedCurrency && formatStr !== 'percent')
  ) {
    const currCode = formatStr.includes(':')
      ? formatStr.split(':')[1]?.trim().toUpperCase() || trimmedCurrency || 'USD'
      : trimmedCurrency || 'USD';
    let minFrac = effectiveNotation === 'compact' ? 0 : precision;
    let maxFrac =
      effectiveNotation === 'compact' ? Math.max(precision, 1) : precision;
    if (!precisionExplicit && effectiveNotation === 'standard') {
      try {
        const currDefaults = new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: currCode,
        }).resolvedOptions();
        if (currDefaults.maximumFractionDigits === 0) {
          minFrac = 0;
          maxFrac = 0;
        }
      } catch {
        // Keep precision fallback.
      }
    }
    const currOpts: Intl.NumberFormatOptions = {
      style: 'currency',
      currency: currCode,
      currencyDisplay: spoken ? 'name' : isAbbr ? 'narrowSymbol' : 'symbol',
      notation: effectiveNotation,
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
      ...numFormatObj,
    };
    try {
      return formatNumSafe(rawValue, locale, currOpts, ns);
    } catch {
      return `${currCode} ${rawValue.toFixed(precision)}`;
    }
  }

  if (formatStr === 'percent') {
    const ratio = max > 1 || min < 0 ? rawValue / 100 : rawValue;
    return formatNumSafe(
      ratio,
      locale,
      {
        style: 'percent',
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
        ...numFormatObj,
      },
      ns,
    );
  }

  const trimmedUnit = unit.trim();
  if (trimmedUnit) {
    const converted = convertSliderUnit(rawValue, trimmedUnit, unitSystem);
    const displayVal = converted.value;
    const displayUnit = converted.unit;
    const unitPrecision = converted.converted ? Math.max(precision, 1) : precision;
    const unitOpts: Intl.NumberFormatOptions = {
      style: 'unit',
      unit: displayUnit,
      unitDisplay: spoken ? 'long' : isAbbr ? 'narrow' : 'short',
      notation: effectiveNotation,
      minimumFractionDigits: effectiveNotation === 'compact' ? 0 : unitPrecision,
      maximumFractionDigits:
        effectiveNotation === 'compact' ? Math.max(unitPrecision, 1) : unitPrecision,
      ...numFormatObj,
      ...(ns ? { numberingSystem: ns } : {}),
    };
    try {
      return new Intl.NumberFormat(locale, unitOpts).format(displayVal);
    } catch {
      if (ns) {
        try {
          const withoutNs = { ...unitOpts };
          delete withoutNs.numberingSystem;
          return new Intl.NumberFormat(locale, withoutNs).format(displayVal);
        } catch {
          // Fall through to custom unit symbol.
        }
      }
      // Custom unit symbol not in Intl unit list (e.g. "dB", "Hz", "px").
      const numText = formatNumSafe(
        displayVal,
        locale,
        {
          notation: effectiveNotation,
          minimumFractionDigits: effectiveNotation === 'compact' ? 0 : unitPrecision,
          maximumFractionDigits:
            effectiveNotation === 'compact' ? Math.max(unitPrecision, 1) : unitPrecision,
          ...numFormatObj,
        },
        ns,
      );
      return appendUnitSymbol(numText, displayUnit);
    }
  }

  if (effectiveNotation !== 'standard' || Object.keys(numFormatObj).length > 0) {
    return formatNumSafe(
      rawValue,
      locale,
      {
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
        ...numFormatObj,
      },
      ns,
    );
  }

  return formatNumSafe(
    rawValue,
    locale,
    {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    },
    ns,
  );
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
    mapped === 'max' ||
    mapped === 'reset' ||
    mapped === 'dismiss' ||
    mapped === 'tooltip'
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

// --- Area 06: Media, devices, real-time streaming, scheduling, compare, rating, speed, SSR, debug ---

export type WarSliderVolumeCurve = 'linear' | 'perceptual' | 'logarithmic';

/** Maps a normalized `[0, 1]` slider ratio to an audio element volume `[0, 1]` using the selected curve. */
export function sliderRatioToVolume(
  ratio: number,
  curve: WarSliderVolumeCurve = 'perceptual',
): number {
  const r = Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  if (r <= 0) return 0;
  if (r >= 1) return 1;
  if (curve === 'linear') return r;
  if (curve === 'logarithmic') {
    return Math.min(1, Math.max(0, Math.pow(10, (r - 1) * 2)));
  }
  return Math.min(1, Math.max(0, r * r));
}

/** Maps an audio element volume `[0, 1]` back to a normalized `[0, 1]` slider ratio using the selected curve. */
export function volumeToSliderRatio(
  volume: number,
  curve: WarSliderVolumeCurve = 'perceptual',
): number {
  const v = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  if (curve === 'linear') return v;
  if (curve === 'logarithmic') {
    return Math.min(1, Math.max(0, 1 + Math.log10(v) / 2));
  }
  return Math.min(1, Math.max(0, Math.sqrt(v)));
}

export interface WarSliderBufferedRange {
  start: number;
  end: number;
}

export interface WarSliderChapter {
  time: number;
  label: string;
  thumbnail?: string;
}

/** Lit attribute converter for `buffered`: accepts numeric end or JSON array of `{ start, end }`. */
export const bufferedConverter = {
  fromAttribute(
    value: string | null,
  ): number | readonly WarSliderBufferedRange[] | null {
    if (value === null) return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        return Array.isArray(parsed)
          ? (parsed as readonly WarSliderBufferedRange[])
          : null;
      } catch {
        return null;
      }
    }
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : null;
  },
  toAttribute(
    value: number | readonly WarSliderBufferedRange[] | null,
  ): string | null {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
    if (Array.isArray(value)) {
      return JSON.stringify(value);
    }
    return null;
  },
};

/** Clamps and filters buffered ranges into valid `[min, max]` segments. */
export function normalizeBufferedRanges(
  buffered: number | readonly WarSliderBufferedRange[] | null | undefined,
  min: number,
  max: number,
): WarSliderBufferedRange[] {
  if (buffered === null || buffered === undefined || max <= min) return [];
  if (typeof buffered === 'number') {
    if (!Number.isFinite(buffered)) return [];
    const end = Math.min(max, Math.max(min, buffered));
    return end > min ? [{ start: min, end }] : [];
  }
  if (!Array.isArray(buffered)) return [];
  const items: readonly unknown[] = buffered;
  const out: WarSliderBufferedRange[] = [];
  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const item = rawItem as Record<string, unknown>;
    const s = Number(item.start);
    const e = Number(item.end);
    if (!Number.isFinite(s) || !Number.isFinite(e)) continue;
    const start = Math.min(max, Math.max(min, s));
    const end = Math.min(max, Math.max(min, e));
    if (end > start) {
      out.push({ start, end });
    }
  }
  return out;
}

/** Normalizes and sorts video chapters within `[min, max]`. */
export function normalizeChapters(
  chapters: readonly WarSliderChapter[] | null | undefined,
  min: number,
  max: number,
): WarSliderChapter[] {
  if (!Array.isArray(chapters) || max < min) return [];
  const items: readonly unknown[] = chapters;
  const out: WarSliderChapter[] = [];
  for (const rawCh of items) {
    if (!rawCh || typeof rawCh !== 'object') continue;
    const ch = rawCh as Record<string, unknown>;
    const t = Number(ch.time);
    if (!Number.isFinite(t)) continue;
    const time = Math.min(max, Math.max(min, t));
    out.push({
      time,
      label: typeof ch.label === 'string' ? ch.label : '',
      thumbnail: typeof ch.thumbnail === 'string' ? ch.thumbnail : undefined,
    });
  }
  return out.sort((a, b) => a.time - b.time);
}

/** Finds the active chapter for a given playback time. */
export function findActiveChapter(
  time: number,
  chapters: readonly WarSliderChapter[],
): WarSliderChapter | null {
  if (!Number.isFinite(time) || chapters.length === 0) return null;
  let active: WarSliderChapter | null = null;
  for (const ch of chapters) {
    if (time >= ch.time - 1e-6) {
      active = ch;
    } else {
      break;
    }
  }
  return active;
}

/** Formats seconds into `m:ss` or `h:mm:ss` media timestamps. */
export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export type WarSliderPreviewEffectMode =
  | 'brightness'
  | 'contrast'
  | 'saturate'
  | 'hue'
  | 'temperature'
  | 'opacity'
  | 'custom';

export interface WarSliderPreviewEffect {
  mode: WarSliderPreviewEffectMode;
  target?: HTMLElement | string | null;
  label?: string;
  cssProperty?: string;
  filter?: (rawValue: number, ratio: number) => string;
}

const PREVIEW_EFFECT_MODES = new Set<WarSliderPreviewEffectMode>([
  'brightness',
  'contrast',
  'saturate',
  'hue',
  'temperature',
  'opacity',
  'custom',
]);

/** Type guard for live preview effect modes. */
export function isPreviewEffectMode(
  value: unknown,
): value is WarSliderPreviewEffectMode {
  return (
    typeof value === 'string' &&
    PREVIEW_EFFECT_MODES.has(value as WarSliderPreviewEffectMode)
  );
}

/** Lit attribute converter for `preview`: supports string effect names, JSON arrays/objects, or null. */
export const previewConverter = {
  fromAttribute(value: string | null): unknown {
    if (value === null) return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  },
  toAttribute(value: unknown): string | null {
    if (typeof value === 'string') return value || null;
    return null;
  },
};

/** Computes CSS `filter` and `opacity` declarations for a live preview effect. */
export function resolvePreviewEffectCss(
  mode: WarSliderPreviewEffectMode,
  rawValue: number,
  min: number,
  max: number,
  customFilter?: (rawValue: number, ratio: number) => string,
): { filter: string; opacity: string } {
  const span = max - min;
  const ratio =
    span > 0 ? Math.min(1, Math.max(0, (rawValue - min) / span)) : 0.5;
  const factor = max <= 3 && min >= 0 ? rawValue : rawValue / 100;
  const safeFactor = Math.max(0, Number.isFinite(factor) ? factor : 1);

  switch (mode) {
    case 'brightness':
      return {
        filter: `brightness(${safeFactor.toFixed(3)})`,
        opacity: '1',
      };
    case 'contrast':
      return {
        filter: `contrast(${safeFactor.toFixed(3)})`,
        opacity: '1',
      };
    case 'saturate':
      return {
        filter: `saturate(${safeFactor.toFixed(3)})`,
        opacity: '1',
      };
    case 'hue': {
      const deg = max <= 1 ? ratio * 360 : rawValue;
      return {
        filter: `hue-rotate(${Math.round(deg)}deg)`,
        opacity: '1',
      };
    }
    case 'temperature': {
      // Maps normalized ratio 0..1 from cool (negative hue shift) to warm (sepia/saturate).
      const warmth = Math.max(0, (ratio - 0.5) * 2);
      const coolness = Math.max(0, (0.5 - ratio) * 2);
      const sepiaPct = Math.round(warmth * 60);
      const hueDeg = Math.round(coolness * -24);
      const satPct = Math.round(100 + warmth * 35);
      return {
        filter: `sepia(${sepiaPct}%) hue-rotate(${hueDeg}deg) saturate(${satPct}%)`,
        opacity: '1',
      };
    }
    case 'opacity': {
      const alpha = max > 1 ? Math.min(1, Math.max(0, rawValue / max)) : Math.min(1, Math.max(0, rawValue));
      return {
        filter: 'none',
        opacity: alpha.toFixed(3),
      };
    }
    case 'custom': {
      let cssFilter = 'none';
      if (typeof customFilter === 'function') {
        try {
          cssFilter = customFilter(rawValue, ratio) || 'none';
        } catch {
          cssFilter = 'none';
        }
      }
      return { filter: cssFilter, opacity: '1' };
    }
  }
}

export interface WarSliderZoomConfig {
  fitValue?: number;
  defaultValue?: number;
  snapLevels?: readonly number[];
  snapRadius?: number;
  showFit?: boolean;
  showReset?: boolean;
}

export const DEFAULT_ZOOM_SNAP_LEVELS: readonly number[] = [
  25, 50, 75, 100, 125, 150, 200, 300, 400,
];

function parseBooleanOrJsonConverter<T>(
  value: string | null,
): boolean | T | null {
  if (value === null) return false;
  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();
  if (lower === '' || lower === 'true') return true;
  if (lower === 'false') return false;
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return true;
    }
  }
  return true;
}

/** Lit attribute converter for `zoom`. */
export const zoomConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<WarSliderZoomConfig>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};

/** Resolves normalized zoom settings within `[min, max]`. */
export function resolveZoomConfig(
  zoom: boolean | WarSliderZoomConfig | null | undefined,
  min: number,
  max: number,
  defaultRaw: number,
): {
  enabled: boolean;
  fitValue: number;
  defaultValue: number;
  snapLevels: number[];
  snapRadius: number;
  showFit: boolean;
  showReset: boolean;
} {
  if (!zoom) {
    return {
      enabled: false,
      fitValue: defaultRaw,
      defaultValue: defaultRaw,
      snapLevels: [],
      snapRadius: 0,
      showFit: false,
      showReset: false,
    };
  }
  const cfg = typeof zoom === 'object' ? zoom : {};
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const fallbackDefault = clamp(
    min <= 100 && max >= 100 ? 100 : defaultRaw,
  );
  const resolvedDefault =
    typeof cfg.defaultValue === 'number' && Number.isFinite(cfg.defaultValue)
      ? clamp(cfg.defaultValue)
      : fallbackDefault;
  const resolvedFit =
    typeof cfg.fitValue === 'number' && Number.isFinite(cfg.fitValue)
      ? clamp(cfg.fitValue)
      : resolvedDefault;
  const rawLevels: readonly unknown[] = Array.isArray(cfg.snapLevels)
    ? cfg.snapLevels
    : DEFAULT_ZOOM_SNAP_LEVELS;
  const snapLevels = rawLevels
    .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max)
    .sort((a, b) => a - b);
  const span = max - min;
  const snapRadius =
    typeof cfg.snapRadius === 'number' &&
    Number.isFinite(cfg.snapRadius) &&
    cfg.snapRadius > 0
      ? cfg.snapRadius
      : span > 0
        ? Math.max(2, span * 0.025)
        : 0;
  return {
    enabled: true,
    fitValue: resolvedFit,
    defaultValue: resolvedDefault,
    snapLevels,
    snapRadius,
    showFit: cfg.showFit !== false,
    showReset: cfg.showReset !== false,
  };
}

export type WarSliderConfirmHandler = (
  value: number | string | Date,
  rawValue: number,
  element: HTMLElement,
) => boolean | Promise<boolean>;

/** Lit attribute converter for `confirm`. */
export const confirmConverter = {
  fromAttribute(value: string | null): boolean | WarSliderConfirmHandler {
    if (value === null) return false;
    const lower = value.trim().toLowerCase();
    return lower === '' || lower === 'true';
  },
  toAttribute(value: unknown): string | null {
    return value === true ? '' : null;
  },
};

export interface WarSliderScheduleRule {
  value?: number | string | Date;
  durationMs?: number;
  returnTo?: number | string | Date;
  startAt?: string | number | Date;
  endAt?: string | number | Date;
  timeZone?: string;
  label?: string;
  autoStart?: boolean;
}

export interface WarSliderScheduleState {
  active: boolean;
  remainingMs: number;
  totalMs: number;
  returnTo: number | string | Date | null;
  label: string;
  timeZone: string;
}

/** Formats remaining schedule milliseconds into a concise `m:ss` or `h:mm:ss` countdown. */
export function formatRemainingDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0:00';
  const totalSeconds = Math.ceil(ms / 1000);
  return formatMediaTime(totalSeconds);
}

export interface WarSliderCompareConfig {
  beforeSrc?: string;
  afterSrc?: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  aspectRatio?: string;
}

/** Lit attribute converter for `compareImages`. */
export const compareImagesConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<WarSliderCompareConfig>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};

export interface WarSliderRatingStop {
  value: number;
  label: string;
  emoji?: string;
}

export const DEFAULT_RATING_EMOJI: readonly string[] = [
  '😠',
  '🙁',
  '😐',
  '🙂',
  '😄',
];

/** Lit attribute converter for `rating`. */
export const ratingConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<readonly WarSliderRatingStop[]>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};

export interface WarSliderSpeedPreset {
  label: string;
  value: number;
}

export interface WarSliderSpeedConfig {
  presets?: readonly WarSliderSpeedPreset[];
  defaultSpeed?: number;
  allowPause?: boolean;
  respectReducedMotion?: boolean;
}

export const DEFAULT_SPEED_PRESETS: readonly WarSliderSpeedPreset[] = [
  { label: '0.25x', value: 0.25 },
  { label: '0.5x', value: 0.5 },
  { label: '1x', value: 1 },
  { label: '1.5x', value: 1.5 },
  { label: '2x', value: 2 },
];

/** Lit attribute converter for `speed`. */
export const speedConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<WarSliderSpeedConfig>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};

/** Formats a numeric playback speed multiplier cleanly (e.g. `1x`, `0.5x`, or paused label). */
export function formatSpeedValue(
  rawValue: number,
  pausedLabel: string,
): string {
  if (!Number.isFinite(rawValue) || rawValue <= 0) return pausedLabel;
  const rounded = Number(rawValue.toFixed(2));
  return `${rounded}x`;
}

export interface WarSliderSsrOptions {
  id?: string;
  name?: string;
  label?: string;
  value?: number | string;
  defaultValue?: number | string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  locale?: string;
  timeZone?: string;
  type?: WarSliderValueType;
  currency?: string;
  notation?: WarSliderNotation;
  disabled?: boolean;
  readOnly?: boolean;
  selected?: boolean;
  loading?: boolean;
  empty?: boolean;
  theme?: 'light' | 'dark' | 'auto' | 'high-contrast';
  density?: WarSliderDensity;
  orientation?: WarSliderOrientation;
  reverse?: boolean;
}

export interface WarSliderSsrState {
  value: number | null;
  min: number | null;
  max: number | null;
  step: number | null;
  locale?: string | null;
  timeZone?: string | null;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Renders server-safe static `<war-slider>` HTML with an accessible static
 * fallback slider inside so SSR pages work with zero browser APIs and hydrate
 * smoothly without value jumps.
 */
export function renderSliderSsrMarkup(
  options: WarSliderSsrOptions = {},
): string {
  const min =
    typeof options.min === 'number' && Number.isFinite(options.min)
      ? options.min
      : 0;
  const max =
    typeof options.max === 'number' && Number.isFinite(options.max) && options.max > min
      ? options.max
      : 100;
  const step =
    typeof options.step === 'number' && Number.isFinite(options.step) && options.step > 0
      ? options.step
      : 1;
  const rawCandidate =
    options.value !== undefined
      ? Number(options.value)
      : options.defaultValue !== undefined
        ? Number(options.defaultValue)
        : min;
  const clamped = snapAndClamp(
    Number.isFinite(rawCandidate) ? rawCandidate : min,
    min,
    max,
    step,
    resolvePrecision(null, step, min, 'number'),
  ).value;
  const pct = max === min ? 0 : ((clamped - min) / (max - min)) * 100;
  const label = options.label ?? 'Slider';
  const unit = options.unit ?? '';
  const locale = options.locale ?? '';
  const timeZone = options.timeZone ?? '';
  const valueType = options.type ?? 'number';
  const useIntlFormat = Boolean(
    locale ||
      timeZone ||
      options.currency ||
      valueType !== 'number' ||
      (options.notation && options.notation !== 'standard'),
  );
  const precision = resolvePrecision(null, step, min, valueType);
  const valueText = options.empty
    ? ''
    : useIntlFormat
      ? formatSliderValue({
          rawValue: clamped,
          min,
          max,
          type: valueType,
          displayAs: 'value',
          relativeBase: min,
          precision,
          locale: locale || 'en-US',
          timeZone: timeZone || 'UTC',
          format: null,
          unit,
          currency: options.currency ?? '',
          notation: options.notation ?? 'standard',
          stops: [],
        })
      : `${clamped}${unit}`;
  const orientation = options.orientation === 'vertical' ? 'vertical' : 'horizontal';

  const attrs: string[] = [
    `ssr`,
    `value="${escapeHtmlAttr(String(clamped))}"`,
    `min="${escapeHtmlAttr(String(min))}"`,
    `max="${escapeHtmlAttr(String(max))}"`,
    `step="${escapeHtmlAttr(String(step))}"`,
    `data-ssr-value="${escapeHtmlAttr(String(clamped))}"`,
    `data-ssr-min="${escapeHtmlAttr(String(min))}"`,
    `data-ssr-max="${escapeHtmlAttr(String(max))}"`,
    `data-ssr-step="${escapeHtmlAttr(String(step))}"`,
  ];
  if (options.id) attrs.push(`id="${escapeHtmlAttr(options.id)}"`);
  if (options.name) attrs.push(`name="${escapeHtmlAttr(options.name)}"`);
  if (options.label) attrs.push(`label="${escapeHtmlAttr(options.label)}"`);
  if (options.defaultValue !== undefined) {
    attrs.push(`default-value="${escapeHtmlAttr(String(options.defaultValue))}"`);
  }
  if (options.unit) attrs.push(`unit="${escapeHtmlAttr(options.unit)}"`);
  if (locale) {
    attrs.push(`locale="${escapeHtmlAttr(locale)}"`);
    attrs.push(`data-ssr-locale="${escapeHtmlAttr(locale)}"`);
  }
  if (timeZone) {
    attrs.push(`time-zone="${escapeHtmlAttr(timeZone)}"`);
    attrs.push(`data-ssr-timezone="${escapeHtmlAttr(timeZone)}"`);
  }
  if (valueType !== 'number') {
    attrs.push(`type="${escapeHtmlAttr(valueType)}"`);
  }
  if (options.currency) {
    attrs.push(`currency="${escapeHtmlAttr(options.currency)}"`);
  }
  if (options.notation && options.notation !== 'standard') {
    attrs.push(`notation="${escapeHtmlAttr(options.notation)}"`);
  }
  if (options.empty) attrs.push('data-ssr-empty="true"');
  if (options.disabled) attrs.push('disabled');
  if (options.readOnly) attrs.push('readonly');
  if (options.selected) attrs.push('selected');
  if (options.loading) attrs.push('loading');
  if (options.theme && options.theme !== 'auto') {
    attrs.push(`theme="${escapeHtmlAttr(options.theme)}"`);
    attrs.push(`data-war-theme="${escapeHtmlAttr(options.theme)}"`);
  }
  if (options.density && options.density !== 'default') {
    attrs.push(`density="${escapeHtmlAttr(options.density)}"`);
    attrs.push(`data-density="${escapeHtmlAttr(options.density)}"`);
  }
  const ssrStates: string[] = [];
  if (options.selected) ssrStates.push('selected');
  if (options.disabled) ssrStates.push('disabled');
  if (options.loading) ssrStates.push('loading');
  if (options.empty) ssrStates.push('empty');
  if (options.readOnly) ssrStates.push('readonly');
  if (ssrStates.length > 0) {
    attrs.push(`data-state="${escapeHtmlAttr(ssrStates.join(' '))}"`);
  }
  if (orientation === 'vertical') attrs.push('orientation="vertical"');
  if (options.reverse) attrs.push('reverse');

  return [
    `<war-slider ${attrs.join(' ')}>`,
    `<div class="war-slider-ssr" data-ssr-fallback role="group" aria-label="${escapeHtmlAttr(label)}">`,
    `<div class="war-slider-ssr-header"><span>${escapeHtmlAttr(label)}</span><span>${escapeHtmlAttr(valueText)}</span></div>`,
    `<div class="war-slider-ssr-track" role="slider" tabindex="${options.disabled ? '-1' : '0'}" aria-label="${escapeHtmlAttr(label)}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${clamped}" aria-valuetext="${escapeHtmlAttr(valueText)}" aria-orientation="${orientation}"${options.disabled ? ' aria-disabled="true"' : ''}${options.readOnly ? ' aria-readonly="true"' : ''}>`,
    `<span class="war-slider-ssr-fill" style="width:${pct.toFixed(4)}%"></span>`,
    `<span class="war-slider-ssr-thumb" style="left:${pct.toFixed(4)}%"></span>`,
    `</div>`,
    `</div>`,
    `</war-slider>`,
  ].join('');
}

/** Extracts serialized SSR bounds and value from a pre-rendered host element. */
export function extractSliderSsrState(el: {
  getAttribute(name: string): string | null;
}): WarSliderSsrState | null {
  const rawVal = el.getAttribute('data-ssr-value') ?? el.getAttribute('value');
  const rawMin = el.getAttribute('data-ssr-min') ?? el.getAttribute('min');
  const rawMax = el.getAttribute('data-ssr-max') ?? el.getAttribute('max');
  const rawStep = el.getAttribute('data-ssr-step') ?? el.getAttribute('step');
  const rawLocale = el.getAttribute('data-ssr-locale') ?? el.getAttribute('locale');
  const rawTimeZone =
    el.getAttribute('data-ssr-timezone') ?? el.getAttribute('time-zone');
  const toNum = (s: string | null): number | null => {
    if (s === null || s.trim() === '') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  };
  const state: WarSliderSsrState = {
    value: toNum(rawVal),
    min: toNum(rawMin),
    max: toNum(rawMax),
    step: toNum(rawStep),
  };
  if (rawLocale && rawLocale.trim() !== '') {
    state.locale = rawLocale.trim();
  }
  if (rawTimeZone && rawTimeZone.trim() !== '') {
    state.timeZone = rawTimeZone.trim();
  }
  if (
    state.value === null &&
    state.min === null &&
    state.max === null &&
    state.step === null &&
    !state.locale &&
    !state.timeZone
  ) {
    return null;
  }
  return state;
}

export interface WarSliderDebugState {
  value: number | string | Date;
  rawValue: number;
  defaultValue: number | string | Date;
  min: number;
  max: number;
  step: number;
  precision: number;
  percent: number;
  type: WarSliderValueType;
  scale: WarSliderScale;
  orientation: WarSliderOrientation;
  direction: 'ltr' | 'rtl';
  disabled: boolean;
  readOnly: boolean;
  controlled: boolean;
  dirty: boolean;
  touched: boolean;
  valid: boolean;
  invalid: boolean;
  busy: boolean;
  pending: boolean;
  dragging: boolean;
  hovering: boolean;
  pressed: boolean;
  focused: boolean;
  muted: boolean;
  scheduleActive: boolean;
  stats: WarSliderStats;
  loading?: boolean;
  errorState?: boolean;
  empty?: boolean;
  paused?: boolean;
  animate?: boolean;
  locale?: string;
  clockTime?: number;
  eventLogCount?: number;
  perf?: WarSliderPerfMetrics;
  dataSummary?: WarSliderDataSummary;
  lazyFeatures?: Readonly<Record<WarSliderLazyFeature, WarSliderLazyFeatureStatus>>;
}

export interface BuildKeymapOptions {
  customKeymap?: Readonly<Record<string, string>> | null;
  vertical: boolean;
  visuallyReversed: boolean;
  holdToFill?: boolean;
  descriptions: {
    increment: string;
    decrement: string;
    pageUp: string;
    pageDown: string;
    min: string;
    max: string;
    fine: string;
    coarse: string;
    hold: string;
    dismiss: string;
    reset: string;
    tooltip: string;
  };
}

/** Builds the documented list of active keyboard bindings for help screens and `aria-keyshortcuts`. */
export function buildSliderKeymapEntries(
  options: BuildKeymapOptions,
): WarSliderKeymapEntry[] {
  const { customKeymap, vertical, visuallyReversed, holdToFill, descriptions } =
    options;
  const labelFor = (action: string): string => {
    switch (action) {
      case 'increment':
        return descriptions.increment;
      case 'decrement':
        return descriptions.decrement;
      case 'pageUp':
        return descriptions.pageUp;
      case 'pageDown':
        return descriptions.pageDown;
      case 'min':
        return descriptions.min;
      case 'max':
        return descriptions.max;
      case 'reset':
        return descriptions.reset;
      case 'dismiss':
        return descriptions.dismiss;
      case 'tooltip':
        return descriptions.tooltip;
      default:
        return action;
    }
  };

  const baseKeys = [
    'ArrowRight',
    'ArrowLeft',
    'ArrowUp',
    'ArrowDown',
    'PageUp',
    'PageDown',
    'Home',
    'End',
  ];
  const entries: WarSliderKeymapEntry[] = [];
  const seen = new Set<string>();

  for (const key of baseKeys) {
    const action = resolveKeyAction(
      key,
      customKeymap,
      vertical,
      visuallyReversed,
    );
    if (action) {
      seen.add(key);
      entries.push({ key, action, description: labelFor(action) });
    }
  }

  if (customKeymap) {
    for (const [key, action] of Object.entries(customKeymap)) {
      if (!key || !action || seen.has(key)) continue;
      seen.add(key);
      entries.push({ key, action, description: labelFor(action) });
    }
  }

  entries.push({
    key: 'Shift + Arrow',
    action: 'pageUp',
    description: descriptions.coarse,
  });
  entries.push({
    key: 'Alt + Arrow',
    action: 'increment',
    description: descriptions.fine,
  });
  if (holdToFill) {
    entries.push({
      key: 'Space / Enter',
      action: 'hold',
      description: descriptions.hold,
    });
  }
  if (!seen.has('Escape')) {
    entries.push({
      key: 'Escape',
      action: 'dismiss',
      description: descriptions.dismiss,
    });
  }

  return entries;
}

export interface BuildTextAlternativeOptions {
  summary: string;
  marks: readonly { rawValue: number; label: string }[];
  formatMarkValue: (raw: number) => string;
  marksTemplate: (marks: string) => string;
  moreMarksTemplate: (marks: string, count: number) => string;
  noMarksLabel: string;
  tooltipText: string;
  tooltipTemplate: (tooltip: string) => string;
  extraNotes?: readonly string[];
}

/** Builds a concise, deterministic text alternative covering value, marks, and tooltip. */
export function buildSliderTextAlternative(
  options: BuildTextAlternativeOptions,
): string {
  const parts: string[] = [options.summary];
  if (options.marks.length > 0) {
    const limit = 8;
    const shown = options.marks
      .slice(0, limit)
      .map((m) => (m.label ? `${m.label} (${options.formatMarkValue(m.rawValue)})` : options.formatMarkValue(m.rawValue)))
      .join(', ');
    const markText =
      options.marks.length > limit
        ? options.moreMarksTemplate(shown, options.marks.length - limit)
        : shown;
    parts.push(options.marksTemplate(markText));
  } else {
    parts.push(options.noMarksLabel);
  }
  if (options.tooltipText) {
    parts.push(options.tooltipTemplate(options.tooltipText));
  }
  if (options.extraNotes) {
    for (const note of options.extraNotes) {
      if (note && !parts.includes(note)) parts.push(note);
    }
  }
  return parts.join('. ');
}

/** Groups a burst of announcements into one concise polite message. */
export function groupAnnouncementMessages(
  entries: readonly WarSliderAnnouncementEntry[],
): string {
  if (entries.length === 0) return '';
  let latestValue: string | null = null;
  const others: string[] = [];
  for (const entry of entries) {
    const clean = entry.text.trim();
    if (!clean) continue;
    if (entry.category === 'value') {
      latestValue = clean;
    } else if (!others.includes(clean)) {
      others.push(clean);
    }
  }
  const combined: string[] = [];
  if (latestValue) combined.push(latestValue);
  for (const msg of others) {
    if (msg !== latestValue) combined.push(msg);
  }
  return combined.join('. ');
}

// --- Area 10: Data adapters, typed surface, and bundler metadata ---

export type WarSliderSlotName =
  | ''
  | 'thumb'
  | 'label'
  | 'header'
  | 'tooltip'
  | 'empty'
  | 'before'
  | 'after';

export type WarSliderEventName =
  | 'war-slider-input-start'
  | 'war-slider-input'
  | 'war-slider-input-end'
  | 'war-slider-change'
  | 'war-slider-clamp'
  | 'war-slider-sync-error'
  | 'war-slider-hold-complete'
  | 'war-slider-hold-cancel'
  | 'war-slider-zone-change'
  | 'war-slider-retry'
  | 'war-slider-popover-open'
  | 'war-slider-popover-close'
  | 'war-slider-popover-apply'
  | 'war-slider-focus'
  | 'war-slider-blur'
  | 'war-slider-invalid'
  | 'war-slider-preset-select'
  | 'war-slider-warning-confirm'
  | 'war-slider-link-update'
  | 'war-slider-submit'
  | 'war-slider-submit-success'
  | 'war-slider-submit-error'
  | 'war-slider-submit-cancel'
  | 'war-slider-restore'
  | 'war-slider-interaction'
  | 'war-slider-mute-change'
  | 'war-slider-seek'
  | 'war-slider-zoom-fit'
  | 'war-slider-zoom-reset'
  | 'war-slider-stream-update'
  | 'war-slider-device-confirm'
  | 'war-slider-device-error'
  | 'war-slider-schedule-start'
  | 'war-slider-schedule-end'
  | 'war-slider-schedule-cancel'
  | 'war-slider-speed-change'
  | 'war-slider-hydrate'
  | 'war-slider-announce'
  | 'war-slider-change-summary'
  | 'war-slider-keymap-action'
  | 'war-slider-locale-change'
  | 'war-slider-error'
  | 'war-slider-feature-load'
  | 'war-slider-feature-error'
  | 'war-slider-pause-change';

/**
 * Bidirectional adapter converting between an external domain/API data shape
 * (`TModel`) and WarSlider's internal value (`TValue`).
 */
export interface WarSliderAdapter<
  TModel = unknown,
  TValue = number | string | Date,
> {
  readonly name?: string;
  fromModel(model: TModel): TValue | null | undefined;
  toModel(value: TValue, previousModel?: TModel): TModel;
  extractBounds?(
    model: TModel,
  ): { min?: number; max?: number; step?: number } | null;
  extractStops?(
    model: TModel,
  ): readonly (string | number | Record<string, unknown>)[] | null;
}

function toSliderScalar(raw: unknown): number | string | Date | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (raw instanceof Date) {
    return Number.isFinite(raw.getTime()) ? raw : null;
  }
  if (typeof raw === 'string') return raw;
  return null;
}

/** Creates a reusable adapter for flat record/row objects (e.g. `{ id, volume }`). */
export function createWarSliderFlatRowAdapter<
  T extends Record<string, unknown> = Record<string, unknown>,
>(
  valueKey: keyof T & string,
  boundsKeys?: {
    minKey?: keyof T & string;
    maxKey?: keyof T & string;
    stepKey?: keyof T & string;
  },
): WarSliderAdapter<T, number | string | Date> {
  return {
    name: `flat:${valueKey}`,
    fromModel(model) {
      if (!model || typeof model !== 'object') return null;
      return toSliderScalar(model[valueKey]);
    },
    toModel(value, previousModel) {
      const base =
        previousModel && typeof previousModel === 'object'
          ? { ...previousModel }
          : ({} as T);
      (base as Record<string, unknown>)[valueKey] = value;
      return base;
    },
    extractBounds(model) {
      if (!model || typeof model !== 'object' || !boundsKeys) return null;
      const out: { min?: number; max?: number; step?: number } = {};
      if (boundsKeys.minKey && typeof model[boundsKeys.minKey] === 'number') {
        out.min = model[boundsKeys.minKey] as number;
      }
      if (boundsKeys.maxKey && typeof model[boundsKeys.maxKey] === 'number') {
        out.max = model[boundsKeys.maxKey] as number;
      }
      if (boundsKeys.stepKey && typeof model[boundsKeys.stepKey] === 'number') {
        out.step = model[boundsKeys.stepKey] as number;
      }
      return Object.keys(out).length > 0 ? out : null;
    },
  };
}

function readNestedPath(obj: unknown, parts: readonly string[]): unknown {
  let curr: unknown = obj;
  for (const part of parts) {
    if (!curr || typeof curr !== 'object') return undefined;
    curr = (curr as Record<string, unknown>)[part];
  }
  return curr;
}

function writeNestedPath<T extends Record<string, unknown>>(
  obj: T | undefined,
  parts: readonly string[],
  value: unknown,
): T {
  const root: Record<string, unknown> =
    obj && typeof obj === 'object' ? { ...obj } : {};
  let curr: Record<string, unknown> = root;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    if (!key) continue;
    const next = curr[key];
    const cloned =
      next && typeof next === 'object' && !Array.isArray(next)
        ? { ...(next as Record<string, unknown>) }
        : {};
    curr[key] = cloned;
    curr = cloned;
  }
  const leaf = parts[parts.length - 1];
  if (leaf) curr[leaf] = value;
  return root as T;
}

/** Creates a reusable adapter for nested object dot-paths (e.g. `'audio.output.gain'`). */
export function createWarSliderNestedAdapter<
  T extends Record<string, unknown> = Record<string, unknown>,
>(path: string): WarSliderAdapter<T, number | string | Date> {
  const parts = path
    .split('.')
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    name: `nested:${path}`,
    fromModel(model) {
      if (!model || typeof model !== 'object' || parts.length === 0) return null;
      return toSliderScalar(readNestedPath(model, parts));
    },
    toModel(value, previousModel) {
      if (parts.length === 0) {
        return (previousModel ?? {}) as T;
      }
      return writeNestedPath(previousModel, parts, value);
    },
  };
}

export interface WarSliderApiAdapterOptions {
  dataPath?: string;
  valueKey?: string;
  minKey?: string;
  maxKey?: string;
  stepKey?: string;
  scaleFactor?: number;
  precision?: number;
}

/** Creates a reusable adapter for API payloads (supports nested `dataPath` and `scaleFactor`). */
export function createWarSliderApiAdapter<
  T extends Record<string, unknown> = Record<string, unknown>,
>(options: WarSliderApiAdapterOptions = {}): WarSliderAdapter<T, number> {
  const valueKey = options.valueKey ?? 'value';
  const dataParts = (options.dataPath ?? 'data')
    .split('.')
    .map((p) => p.trim())
    .filter(Boolean);
  const fullParts = [...dataParts, valueKey];
  const factor =
    typeof options.scaleFactor === 'number' &&
    Number.isFinite(options.scaleFactor) &&
    options.scaleFactor !== 0
      ? options.scaleFactor
      : 1;
  const roundVal = (n: number): number =>
    typeof options.precision === 'number' && options.precision >= 0
      ? Number(n.toFixed(options.precision))
      : n;

  return {
    name: `api:${fullParts.join('.')}`,
    fromModel(model) {
      if (!model || typeof model !== 'object') return null;
      const direct = readNestedPath(model, fullParts);
      const fallback = model[valueKey];
      const raw =
        typeof direct === 'number'
          ? direct
          : typeof fallback === 'number'
            ? fallback
            : Number.NaN;
      if (!Number.isFinite(raw)) return null;
      return roundVal(raw * factor);
    },
    toModel(value, previousModel) {
      const numeric = typeof value === 'number' ? value : Number(value);
      const converted = Number.isFinite(numeric)
        ? roundVal(numeric / factor)
        : 0;
      return writeNestedPath(previousModel, fullParts, converted);
    },
    extractBounds(model) {
      if (!model || typeof model !== 'object') return null;
      const container =
        (dataParts.length > 0
          ? (readNestedPath(model, dataParts) as Record<string, unknown> | undefined)
          : model) ?? model;
      if (!container || typeof container !== 'object') return null;
      const out: { min?: number; max?: number; step?: number } = {};
      if (options.minKey && typeof container[options.minKey] === 'number') {
        out.min = roundVal((container[options.minKey] as number) * factor);
      }
      if (options.maxKey && typeof container[options.maxKey] === 'number') {
        out.max = roundVal((container[options.maxKey] as number) * factor);
      }
      if (options.stepKey && typeof container[options.stepKey] === 'number') {
        out.step = roundVal((container[options.stepKey] as number) * factor);
      }
      return Object.keys(out).length > 0 ? out : null;
    },
  };
}

/** Creates a lossy-safe numeric scale adapter (e.g. `0..1` backend ratio <-> `0..100` UI). */
export function createWarSliderScaleAdapter(options: {
  scale: number;
  offset?: number;
  precision?: number;
  min?: number;
  max?: number;
}): WarSliderAdapter<number, number> {
  const scale =
    Number.isFinite(options.scale) && options.scale !== 0 ? options.scale : 1;
  const offset = Number.isFinite(options.offset) ? (options.offset ?? 0) : 0;
  const clamp = (n: number): number => {
    let v = n;
    if (typeof options.min === 'number') v = Math.max(options.min, v);
    if (typeof options.max === 'number') v = Math.min(options.max, v);
    if (typeof options.precision === 'number' && options.precision >= 0) {
      v = Number(v.toFixed(options.precision));
    }
    return v;
  };
  return {
    name: `scale:${scale}`,
    fromModel(model) {
      if (typeof model !== 'number' || !Number.isFinite(model)) return null;
      return clamp((model - offset) * scale);
    },
    toModel(value) {
      const n = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(n)) return offset;
      const out = n / scale + offset;
      return typeof options.precision === 'number' && options.precision >= 0
        ? Number(out.toFixed(options.precision))
        : out;
    },
  };
}

export type WarSliderFeatureKey =
  | 'core'
  | 'model'
  | 'i18n'
  | 'theme'
  | 'integrations'
  | 'testing';

export interface WarSliderFeatureModuleInfo {
  readonly key: WarSliderFeatureKey;
  readonly entrypoint: string;
  readonly sideEffects: boolean;
  readonly approxBytes: number;
  readonly description: string;
}

/** Per-feature entrypoint metadata supporting tree-shaking and CDN/bundler splitting. */
export const SLIDER_FEATURE_MODULES: readonly WarSliderFeatureModuleInfo[] = [
  {
    key: 'core',
    entrypoint: '@warlockcode/warui/components/slider/war-slider',
    sideEffects: true,
    approxBytes: 18400,
    description: 'Core <war-slider> custom element and shadow DOM template.',
  },
  {
    key: 'model',
    entrypoint: '@warlockcode/warui/components/slider/slider-model',
    sideEffects: false,
    approxBytes: 6200,
    description: 'Value parsing, scaling, bounds, SSR markup, and data adapters.',
  },
  {
    key: 'i18n',
    entrypoint: '@warlockcode/warui/components/slider/slider-i18n',
    sideEffects: false,
    approxBytes: 3800,
    description: 'ICU formatting, unit conversion, collation, and locale loaders.',
  },
  {
    key: 'theme',
    entrypoint: '@warlockcode/warui/components/slider/slider-theme',
    sideEffects: false,
    approxBytes: 4100,
    description: 'Design tokens, contrast checks, and scoped theme provider.',
  },
  {
    key: 'integrations',
    entrypoint: '@warlockcode/warui/components/slider/slider-integrations',
    sideEffects: false,
    approxBytes: 2400,
    description: 'Form library bindings, store sync, and lazy loader.',
  },
  {
    key: 'testing',
    entrypoint: '@warlockcode/warui/components/slider/slider-testing',
    sideEffects: false,
    approxBytes: 2600,
    description: 'Framework-agnostic and accessible DOM test utilities.',
  },
] as const;

/** Estimates tree-shaken bundle footprint for the selected slider feature modules. */
export function estimateSliderBundleSize(
  features: readonly WarSliderFeatureKey[],
): {
  totalBytes: number;
  modules: readonly WarSliderFeatureModuleInfo[];
  treeShakenPercent: number;
} {
  const wanted = new Set<WarSliderFeatureKey>(['core', ...features]);
  const modules = SLIDER_FEATURE_MODULES.filter((m) => wanted.has(m.key));
  const fullTotal = SLIDER_FEATURE_MODULES.reduce(
    (sum, m) => sum + m.approxBytes,
    0,
  );
  const totalBytes = modules.reduce((sum, m) => sum + m.approxBytes, 0);
  const treeShakenPercent =
    fullTotal > 0 ? Math.round(((fullTotal - totalBytes) / fullTotal) * 100) : 0;
  return { totalBytes, modules, treeShakenPercent };
}
