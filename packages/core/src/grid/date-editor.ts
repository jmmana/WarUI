import { GridConfigError } from './create-grid.js';
import {
  analyzeFormat,
  defaultDatePattern,
  formatTokens,
  parseTokens,
  type FormatOptions,
  type TwoDigitYearOptions,
} from '../datetime/format.js';

export type DateValueType = 'iso' | 'date';

export interface DateEditorParams {
  /** Token pattern such as `dd/MM/yyyy`. Defaults to the locale short date. */
  readonly format?: string;
  /** BCP 47 locale. Defaults to en-US. */
  readonly locale?: string;
  /** Earliest allowed date (ISO date string or Date), inclusive. */
  readonly min?: string | Date;
  /** Latest allowed date (ISO date string or Date), inclusive. */
  readonly max?: string | Date;
  /** Stored value: `YYYY-MM-DD` string or a Date at local midnight. Defaults to 'iso'. */
  readonly valueType?: DateValueType;
  /** Return true to disable a day, given as `YYYY-MM-DD`. */
  readonly disabledDates?: (iso: string) => boolean;
  /** 0 is Sunday. Defaults to 0. */
  readonly firstDayOfWeek?: number;
  /** An empty input commits null. Defaults to false. */
  readonly allowNull?: boolean;
  /** How two-digit years expand. Defaults to a pivot of 70. */
  readonly twoDigitYear?: TwoDigitYearOptions;
  /** Clock for the current-day marker, for tests. */
  readonly now?: () => Date;
}

export type DateEditorErrorCode =
  'empty' | 'invalid' | 'impossible' | 'min' | 'max' | 'disabled';

export type DateEditorResult =
  | {
      readonly ok: true;
      readonly value: string | Date | null;
      readonly iso: string | null;
    }
  | {
      readonly ok: false;
      readonly code: DateEditorErrorCode;
      readonly message: string;
    };

export interface CalendarDay {
  readonly iso: string;
  readonly day: number;
  readonly inMonth: boolean;
  readonly disabled: boolean;
  readonly today: boolean;
  readonly selected: boolean;
  /** Full date label for assistive technology. */
  readonly label: string;
}

export interface CalendarMonth {
  readonly label: string;
  readonly weekdays: readonly {
    readonly short: string;
    readonly long: string;
  }[];
  /** Always six weeks of seven days. */
  readonly weeks: readonly (readonly CalendarDay[])[];
}

export interface DateEditor {
  readonly pattern: string;
  readonly locale: string;
  readonly valueType: DateValueType;
  /** Parses typed text with the pattern and applies range and disabled rules. */
  parse(text: string): DateEditorResult;
  /** ISO date of a stored value (string or Date), or undefined when it is not a valid date. */
  fromStored(value: unknown): string | undefined;
  /** Stored value for an ISO date, following valueType. No timezone shift. */
  toStored(iso: string): string | Date;
  /** Display text of a stored value, or an empty string. */
  formatDate(value: unknown): string;
  getDisabledReason(iso: string): 'min' | 'max' | 'disabled' | undefined;
  getMonth(year: number, month: number, selectedIso?: string): CalendarMonth;
  /** Next focused day for a calendar key, or undefined for other keys. */
  moveFocus(iso: string, key: string, shift?: boolean): string | undefined;
  getDayAria(
    iso: string,
    selectedIso?: string,
  ): {
    readonly role: 'gridcell';
    readonly 'aria-label': string;
    readonly 'aria-disabled'?: 'true';
    readonly 'aria-current'?: 'date';
    readonly 'aria-selected': 'true' | 'false';
  };
  /** True for Alt+ArrowDown, which opens the calendar. */
  isOpenKey(event: {
    readonly key: string;
    readonly altKey?: boolean;
  }): boolean;
  /** Current local day as an ISO date. */
  today(): string;
}

const DAY = 86_400_000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad = (n: number, w = 2) => String(n).padStart(w, '0');

function utc(y: number, m: number, d: number): number {
  const dt = new Date(0);
  dt.setUTCFullYear(y, m - 1, d);
  return dt.getTime();
}
function valid(y: number, m: number, d: number): boolean {
  if (!Number.isInteger(y) || m < 1 || m > 12 || d < 1) return false;
  const dt = new Date(utc(y, m, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}
function isoOf(ms: number): string {
  const dt = new Date(ms);
  return `${pad(dt.getUTCFullYear(), 4)}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}
function split(iso: string): [number, number, number] {
  const m = ISO.exec(iso);
  return [Number(m?.[1]), Number(m?.[2]), Number(m?.[3])];
}
function daysIn(y: number, m: number): number {
  return new Date(utc(y, m + 1, 0)).getUTCDate();
}

/** Date editor model: locale parsing, ranges, no-shift storage and calendar navigation. */
export function createDateEditor(params: DateEditorParams = {}): DateEditor {
  const locale = params.locale ?? 'en-US';
  const valueType = params.valueType ?? 'iso';
  if (valueType !== 'iso' && valueType !== 'date')
    throw new GridConfigError(
      'editorParams.valueType',
      'expected "iso" or "date"',
    );
  const first = params.firstDayOfWeek ?? 0;
  if (!Number.isInteger(first) || first < 0 || first > 6)
    throw new GridConfigError(
      'editorParams.firstDayOfWeek',
      'expected an integer from 0 to 6',
    );
  try {
    new Intl.DateTimeFormat(locale);
  } catch {
    throw new GridConfigError(
      'editorParams.locale',
      `invalid locale "${locale}"`,
    );
  }
  const pattern =
    params.format ??
    defaultDatePattern(locale).replace(/(?<!y)yy(?!y)/, 'yyyy');
  if (analyzeFormat(pattern, 'date').coarser.length)
    throw new GridConfigError(
      'editorParams.format',
      'expected year, month and day tokens',
    );
  const allowNull = params.allowNull === true;
  const fo: FormatOptions = {
    locale,
    ...(params.twoDigitYear ? { twoDigitYear: params.twoDigitYear } : {}),
  };

  const fromStored = (value: unknown): string | undefined => {
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) return undefined;
      return isoOf(
        utc(value.getFullYear(), value.getMonth() + 1, value.getDate()),
      );
    }
    if (typeof value !== 'string') return undefined;
    const m = ISO.exec(value);
    if (!m || !valid(Number(m[1]), Number(m[2]), Number(m[3])))
      return undefined;
    return value;
  };
  const toStored = (iso: string): string | Date => {
    if (valueType === 'iso') return iso;
    const [y, m, d] = split(iso);
    const dt = new Date(2000, 0, 1);
    dt.setFullYear(y, m - 1, d);
    dt.setHours(0, 0, 0, 0);
    return dt;
  };
  const bound = (name: 'min' | 'max'): string | undefined => {
    const raw = params[name];
    if (raw === undefined) return undefined;
    const iso = fromStored(raw);
    if (iso === undefined)
      throw new GridConfigError(
        `editorParams.${name}`,
        'expected an ISO date string or a Date',
      );
    return iso;
  };
  const min = bound('min');
  const max = bound('max');
  if (min !== undefined && max !== undefined && min > max)
    throw new GridConfigError('editorParams.min', 'must not exceed max');

  const formatIso = (iso: string): string => {
    const [y, m, d] = split(iso);
    return formatTokens(utc(y, m, d), pattern, fo);
  };
  const disabledReason = (iso: string) => {
    if (min !== undefined && iso < min) return 'min' as const;
    if (max !== undefined && iso > max) return 'max' as const;
    if (params.disabledDates) {
      try {
        if (params.disabledDates(iso)) return 'disabled' as const;
      } catch (error) {
        console.error(error);
      }
    }
    return undefined;
  };
  const fail = (
    code: DateEditorErrorCode,
    message: string,
  ): DateEditorResult => ({
    ok: false,
    code,
    message,
  });
  const today = (): string => {
    const n = params.now?.() ?? new Date();
    return isoOf(utc(n.getFullYear(), n.getMonth() + 1, n.getDate()));
  };
  const full = new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    timeZone: 'UTC',
  });
  const label = (iso: string) => {
    const [y, m, d] = split(iso);
    return full.format(new Date(utc(y, m, d)));
  };
  const weekdayNames = (width: 'short' | 'long') =>
    Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, {
        weekday: width,
        timeZone: 'UTC',
      }).format(new Date(Date.UTC(2024, 0, 7 + ((i + first) % 7)))),
    );
  const addMonths = (iso: string, delta: number): string => {
    const [y, m, d] = split(iso);
    const total = y * 12 + (m - 1) + delta;
    const ny = Math.floor(total / 12);
    const nm = (total % 12) + 1;
    return isoOf(utc(ny, nm, Math.min(d, daysIn(ny, nm))));
  };

  return {
    pattern,
    locale,
    valueType,
    fromStored,
    toStored,
    formatDate: (value) => {
      const iso = fromStored(value);
      return iso === undefined ? '' : formatIso(iso);
    },
    getDisabledReason: disabledReason,
    parse(text) {
      const t = String(text).trim();
      if (!t)
        return allowNull
          ? { ok: true, value: null, iso: null }
          : fail('empty', 'Enter a date');
      let parts = parseTokens(t, pattern, fo);
      if (!parts && pattern.includes('yyyy'))
        parts = parseTokens(t, pattern.replace('yyyy', 'yy'), fo);
      if (
        !parts ||
        parts.year === undefined ||
        parts.month === undefined ||
        parts.day === undefined
      )
        return fail('invalid', `Enter a date as ${pattern}`);
      if (!valid(parts.year, parts.month, parts.day))
        return fail('impossible', 'That date does not exist');
      const iso = isoOf(utc(parts.year, parts.month, parts.day));
      const reason = disabledReason(iso);
      if (reason === 'min')
        return fail(
          'min',
          `Choose a date on or after ${formatIso(min as string)}`,
        );
      if (reason === 'max')
        return fail(
          'max',
          `Choose a date on or before ${formatIso(max as string)}`,
        );
      if (reason) return fail('disabled', 'That date is not available');
      return { ok: true, value: toStored(iso), iso };
    },
    getMonth(year, month, selectedIso) {
      const start = utc(year, month, 1);
      const lead = (new Date(start).getUTCDay() - first + 7) % 7;
      const now = today();
      const weeks: CalendarDay[][] = [];
      for (let w = 0; w < 6; w++) {
        const week: CalendarDay[] = [];
        for (let i = 0; i < 7; i++) {
          const ms = start + (w * 7 + i - lead) * DAY;
          const iso = isoOf(ms);
          const dt = new Date(ms);
          week.push({
            iso,
            day: dt.getUTCDate(),
            inMonth: dt.getUTCMonth() === month - 1,
            disabled: disabledReason(iso) !== undefined,
            today: iso === now,
            selected: iso === selectedIso,
            label: label(iso),
          });
        }
        weeks.push(week);
      }
      return {
        label: new Intl.DateTimeFormat(locale, {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(new Date(start)),
        weekdays: weekdayNames('short').map((s, i) => ({
          short: s,
          long: weekdayNames('long')[i] ?? s,
        })),
        weeks,
      };
    },
    moveFocus(iso, key, shift = false) {
      const [y, m, d] = split(iso);
      const ms = utc(y, m, d);
      const dow = (new Date(ms).getUTCDay() - first + 7) % 7;
      switch (key) {
        case 'ArrowLeft':
          return isoOf(ms - DAY);
        case 'ArrowRight':
          return isoOf(ms + DAY);
        case 'ArrowUp':
          return isoOf(ms - 7 * DAY);
        case 'ArrowDown':
          return isoOf(ms + 7 * DAY);
        case 'PageUp':
          return addMonths(iso, shift ? -12 : -1);
        case 'PageDown':
          return addMonths(iso, shift ? 12 : 1);
        case 'Home':
          return isoOf(ms - dow * DAY);
        case 'End':
          return isoOf(ms + (6 - dow) * DAY);
        default:
          return undefined;
      }
    },
    getDayAria(iso, selectedIso) {
      return {
        role: 'gridcell',
        'aria-label': label(iso),
        ...(disabledReason(iso) && { 'aria-disabled': 'true' as const }),
        ...(iso === today() && { 'aria-current': 'date' as const }),
        'aria-selected': iso === selectedIso ? 'true' : 'false',
      };
    },
    isOpenKey: (event) => event.key === 'ArrowDown' && event.altKey === true,
    today,
  };
}
