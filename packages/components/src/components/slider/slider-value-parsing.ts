import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import type { WarSliderStop, NormalizedSliderStop, WarSliderValueType } from './slider-option-types.js';

export const MS_PER_DAY = 86_400_000;

export const DEFAULT_DATE_MIN = Date.UTC(2025, 0, 1);

export const DEFAULT_DATE_MAX = Date.UTC(2025, 11, 31);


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


/** Parses a numeric slider input. */
function parseNumberInput(input: number | string | Date): number | null {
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

/** Parses a date slider input to milliseconds. */
function parseDateInput(input: number | string | Date): number | null {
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

/** Parses a time-of-day slider input to seconds. */
function parseTimeInput(input: number | string | Date): number | null {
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

/** Parses a duration slider input to seconds. */
function parseDurationInput(input: number | string | Date): number | null {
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


/** Parses a number, date, time-of-day, or duration into the shared numeric model. */
export function parseTypedValue(
  input: number | string | Date | null | undefined,
  type: WarSliderValueType,
): number | null {
  if (input === null || input === undefined) return null;

  if (type === 'number') return parseNumberInput(input);

  if (type === 'date') return parseDateInput(input);

  if (type === 'time') return parseTimeInput(input);

  // duration (seconds)
  return parseDurationInput(input);
}


/** Forgiving locale-aware number parser for linked inputs. */
export function parseLocaleNumber(raw: string, locale: string): number | null {
  const trimmed = normalizeDigits(raw)
    .replace(/\u066B/g, '.')
    .replace(/\u066C/g, ',')
    .replace(/\u066A/g, '%')
    .trim();
  if (!trimmed) return null;

  const { group, decimal } = resolveLocaleSeparators(locale);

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

/** Reads the group and decimal separators of a locale. */
function resolveLocaleSeparators(locale: string) {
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
  return { group, decimal };
}
