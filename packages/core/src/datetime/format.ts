import { type WallParts, wallParts } from './zone.js';
import {
  type PickerMode,
  quarterOf,
  weekNumber,
  weekSystem,
} from './period.js';

export type HourCycle = 'h12' | 'h23';

export interface FormatOptions {
  locale?: string;
  fiscalYearStartMonth?: number;
  /** Week numbering for `ww` and `YYYY`. Default ISO. */
  weekStartsOn?: number;
  minimalDaysInFirstWeek?: number;
  /** How a two-digit year expands when parsing. Default: pivot 70 (00–69 → 2000s). */
  twoDigitYear?: TwoDigitYearOptions;
  /** Text for the day period instead of the locale's. */
  meridiemLabels?: MeridiemLabels;
  /** More words accepted when parsing the day period. */
  meridiemAliases?: Partial<Record<'am' | 'pm', readonly string[]>>;
}

export interface MeridiemLabels {
  am: string;
  pm: string;
}

export interface TwoDigitYearOptions {
  strategy?: 'pivot' | 'window' | 'reject';
  /** pivot: values below the pivot are 20xx, the rest 19xx. */
  pivot?: number;
  /** window: the result lies within [now - past, now + future]. */
  past?: number;
  future?: number;
  /** Year the window is centred on; default the current year. */
  nowYear?: number;
}

/** Expands a two-digit year; `undefined` when the strategy rejects two-digit years. */
export function expandTwoDigitYear(
  yy: number,
  options: TwoDigitYearOptions = {},
): number | undefined {
  const strategy = options.strategy ?? 'pivot';
  if (strategy === 'reject') return undefined;
  if (strategy === 'window') {
    const now = options.nowYear ?? new Date().getUTCFullYear();
    const low = now - (options.past ?? 50);
    const century = Math.floor(low / 100) * 100;
    let year = century + yy;
    if (year < low) year += 100;
    return year;
  }
  const pivot = options.pivot ?? 70;
  return yy < pivot ? 2000 + yy : 1900 + yy;
}

const TOKEN =
  /'((?:[^']|'')*)'|yyyy|yy|YYYY|MMMM|MMM|MM|M|dd|d|EEEE|EEE|HH|H|hh|h|mm|ss|SSS|a|A|ww|\{q\}/g;
const pad = (n: number, w = 2): string => String(n).padStart(w, '0');

function names(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
  count: number,
  base: (i: number) => number,
): string[] {
  const f = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  return Array.from({ length: count }, (_, i) => f.format(new Date(base(i))));
}

export const monthNames = (
  locale?: string,
  width: 'long' | 'short' = 'long',
): string[] =>
  names(locale, { month: width }, 12, (i) => Date.UTC(2024, i, 15));
export const weekdayNames = (
  locale?: string,
  width: 'long' | 'short' | 'narrow' = 'short',
): string[] =>
  names(locale, { weekday: width }, 7, (i) => Date.UTC(2024, 0, 7 + i));

export function dayPeriods(
  locale?: string,
  labels?: MeridiemLabels,
): MeridiemLabels {
  if (labels) return labels;
  const part = (h: number): string =>
    new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      hour12: true,
      timeZone: 'UTC',
    })
      .formatToParts(new Date(Date.UTC(2024, 0, 1, h)))
      .find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM');
  return { am: part(3), pm: part(15) };
}

/** Formats wall milliseconds with a token pattern. */
export function formatTokens(
  wall: number,
  pattern: string,
  options: FormatOptions = {},
): string {
  const p = wallParts(wall);
  const locale = options.locale;
  return pattern.replace(TOKEN, (token, literal: string | undefined) => {
    if (literal !== undefined)
      return literal === '' ? "'" : literal.replace(/''/g, "'");
    const h12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
    switch (token) {
      case 'yyyy':
        return pad(p.year, 4);
      case 'yy':
        return pad(p.year % 100);
      case 'YYYY':
        return pad(
          weekNumber(
            wall,
            weekSystem('custom', {
              weekStartsOn: options.weekStartsOn ?? 1,
              minimalDaysInFirstWeek: options.minimalDaysInFirstWeek ?? 4,
            }),
          ).weekYear,
          4,
        );
      case 'MMMM':
        return monthNames(locale)[p.month - 1] ?? '';
      case 'MMM':
        return monthNames(locale, 'short')[p.month - 1] ?? '';
      case 'MM':
        return pad(p.month);
      case 'M':
        return String(p.month);
      case 'dd':
        return pad(p.day);
      case 'd':
        return String(p.day);
      case 'EEEE':
        return weekdayNames(locale, 'long')[new Date(wall).getUTCDay()] ?? '';
      case 'EEE':
        return weekdayNames(locale, 'short')[new Date(wall).getUTCDay()] ?? '';
      case 'HH':
        return pad(p.hour);
      case 'H':
        return String(p.hour);
      case 'hh':
        return pad(h12);
      case 'h':
        return String(h12);
      case 'mm':
        return pad(p.minute);
      case 'ss':
        return pad(p.second);
      case 'SSS':
        return pad(p.millisecond, 3);
      case 'a':
      case 'A': {
        const d = dayPeriods(locale, options.meridiemLabels);
        const text = p.hour < 12 ? d.am : d.pm;
        return token === 'A' ? text.toLocaleUpperCase(locale) : text;
      }
      case 'ww':
        return pad(
          weekNumber(
            wall,
            weekSystem('custom', {
              weekStartsOn: options.weekStartsOn ?? 1,
              minimalDaysInFirstWeek: options.minimalDaysInFirstWeek ?? 4,
            }),
          ).week,
        );
      case '{q}':
        return String(quarterOf(wall, options.fiscalYearStartMonth).index + 1);
      default:
        return token;
    }
  });
}

export interface DefaultFormatOptions {
  locale?: string;
  hourCycle?: HourCycle;
  showSeconds?: boolean;
}

function patternFromParts(parts: Intl.DateTimeFormatPart[]): string {
  return parts
    .map((part) => {
      const v = part.value.replace(/[\u00a0\u202f]/g, ' ');
      switch (part.type) {
        case 'year':
          return v.length === 2 ? 'yy' : 'yyyy';
        case 'month':
          return /\d/.test(v)
            ? v.length === 2
              ? 'MM'
              : 'M'
            : v.length > 4
              ? 'MMMM'
              : 'MMM';
        case 'day':
          return v.length === 2 ? 'dd' : 'd';
        case 'hour':
          return v.length === 2 ? 'hh' : 'h';
        case 'minute':
          return 'mm';
        case 'second':
          return 'ss';
        case 'dayPeriod':
          return 'a';
        default:
          return /[A-Za-z{}']/.test(v) ? `'${v.replace(/'/g, "''")}'` : v;
      }
    })
    .join('');
}

/** The locale short time pattern, with the hour token adjusted for the hour cycle. */
export function defaultTimePattern(options: DefaultFormatOptions = {}): string {
  const hourCycle = options.hourCycle;
  const f = new Intl.DateTimeFormat(options.locale, {
    hour: 'numeric',
    minute: '2-digit',
    ...(options.showSeconds ? { second: '2-digit' as const } : {}),
    ...(hourCycle ? { hourCycle } : {}),
    timeZone: 'UTC',
  });
  const sample = f.formatToParts(new Date(Date.UTC(2024, 0, 1, 9, 5, 7)));
  let pattern = patternFromParts(sample);
  const is12 =
    f.resolvedOptions().hour12 === true ||
    sample.some((s) => s.type === 'dayPeriod');
  const twoDigit =
    sample.find((s) => s.type === 'hour')?.value.length === 2 ||
    (!is12 && hourCycle === 'h23');
  pattern = pattern.replace(
    /hh?/,
    is12 ? (twoDigit ? 'hh' : 'h') : twoDigit ? 'HH' : 'H',
  );
  return pattern;
}

/** The locale short date pattern (numeric month and day, parseable). */
export function defaultDatePattern(locale?: string): string {
  const sample = new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(2024, 2, 5)));
  return patternFromParts(sample);
}

/** The default display pattern of each mode. */
export function defaultPattern(
  mode: PickerMode,
  options: DefaultFormatOptions = {},
): string {
  switch (mode) {
    case 'date':
      return defaultDatePattern(options.locale);
    case 'time':
      return defaultTimePattern(options);
    case 'datetime':
      return `${defaultDatePattern(options.locale)} ${defaultTimePattern(options)}`;
    case 'month': {
      const parts = new Intl.DateTimeFormat(options.locale, {
        year: 'numeric',
        month: '2-digit',
        timeZone: 'UTC',
      }).formatToParts(new Date(Date.UTC(2024, 2, 5)));
      return patternFromParts(parts);
    }
    case 'quarter':
      return 'Q{q} yyyy';
    case 'year':
      return 'yyyy';
    case 'decade':
      return "yyyy's'";
    case 'week':
      return "YYYY-'W'ww";
  }
}

export interface FormatAnalysis {
  finer: string[];
  coarser: string[];
}

const FIELD = {
  year: ['yyyy', 'yy', 'YYYY'],
  month: ['MMMM', 'MMM', 'MM', 'M'],
  day: ['dd', 'd'],
  time: ['HH', 'H', 'hh', 'h', 'mm', 'ss', 'SSS', 'a', 'A'],
  quarter: ['{q}'],
  week: ['ww'],
} as const;

/** Tokens a pattern uses that are finer or coarser than what a mode selects. */
export function analyzeFormat(
  pattern: string,
  mode: PickerMode,
): FormatAnalysis {
  const tokens = new Set<string>();
  pattern.replace(TOKEN, (token, literal: string | undefined) => {
    if (literal === undefined) tokens.add(token);
    return '';
  });
  const has = (list: readonly string[]): boolean =>
    list.some((t) => tokens.has(t));
  const finer: string[] = [];
  const coarser: string[] = [];
  const need = (label: string, list: readonly string[]): void => {
    if (!has(list)) coarser.push(label);
  };
  const reject = (_label: string, list: readonly string[]): void => {
    for (const t of list) if (tokens.has(t)) finer.push(t);
  };
  switch (mode) {
    case 'date':
      reject('time', FIELD.time);
      need('year', FIELD.year);
      need('month', FIELD.month);
      need('day', FIELD.day);
      break;
    case 'datetime':
      need('year', FIELD.year);
      need('month', FIELD.month);
      need('day', FIELD.day);
      need('time', ['HH', 'H', 'hh', 'h']);
      break;
    case 'time':
      reject('date', [...FIELD.year, ...FIELD.month, ...FIELD.day]);
      need('time', ['HH', 'H', 'hh', 'h']);
      break;
    case 'month':
      reject('day', [...FIELD.day, ...FIELD.time]);
      need('year', FIELD.year);
      need('month', FIELD.month);
      break;
    case 'quarter':
      reject('day', [...FIELD.day, ...FIELD.month, ...FIELD.time]);
      need('year', FIELD.year);
      need('quarter', FIELD.quarter);
      break;
    case 'year':
    case 'decade':
      reject('month', [
        ...FIELD.month,
        ...FIELD.day,
        ...FIELD.time,
        ...FIELD.quarter,
      ]);
      need('year', FIELD.year);
      break;
    case 'week':
      reject('time', FIELD.time);
      need('week', FIELD.week);
      break;
  }
  return { finer, coarser };
}

const fold = (text: string, locale?: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(locale);

/** Which day period a word names: a label or alias, else the first unique prefix of one. */
export function matchMeridiem(
  raw: string,
  locale?: string,
  options: FormatOptions = {},
): 'am' | 'pm' | undefined {
  const d = dayPeriods(locale, options.meridiemLabels);
  const words: Record<'am' | 'pm', string[]> = {
    am: [d.am, ...(options.meridiemAliases?.am ?? [])].map((w) =>
      fold(w, locale),
    ),
    pm: [d.pm, ...(options.meridiemAliases?.pm ?? [])].map((w) =>
      fold(w, locale),
    ),
  };
  const typed = fold(raw.trim(), locale);
  if (typed === '') return undefined;
  for (const key of ['am', 'pm'] as const)
    if (words[key].includes(typed)) return key;
  const am = words.am.some((w) => w.startsWith(typed));
  const pm = words.pm.some((w) => w.startsWith(typed));
  if (am !== pm) return am ? 'am' : 'pm';
  return undefined;
}

export interface ParsedParts extends Partial<WallParts> {
  quarter?: number;
  week?: number;
  weekYear?: number;
}

/** Parses text with a token pattern into wall parts. Missing parts stay undefined. */
export function parseTokens(
  text: string,
  pattern: string,
  options: FormatOptions = {},
): ParsedParts | undefined {
  const locale = options.locale;
  const order: string[] = [];
  let source = '';
  let last = 0;
  const escape = (s: string): string =>
    s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const match of pattern.matchAll(TOKEN)) {
    source += escape(pattern.slice(last, match.index));
    last = match.index + match[0].length;
    const token = match[0];
    if (match[1] !== undefined) {
      source += escape(match[1] === '' ? "'" : match[1].replace(/''/g, "'"));
      continue;
    }
    order.push(token);
    if (token === 'yyyy' || token === 'YYYY') source += '(\\d{4})';
    else if (token === 'SSS') source += '(\\d{1,3})';
    else if (token === 'a' || token === 'A') source += '(\\S+)';
    else if (token === 'MMMM' || token === 'MMM')
      source += '([^\\d\\s\\-/.,:]+)';
    else if (token === '{q}') source += '([1-4])';
    else if (token === 'EEEE' || token === 'EEE') source += '([^\\d\\s]+)';
    else source += '(\\d{1,2})';
  }
  source += escape(pattern.slice(last));
  const m = new RegExp(`^\\s*${source}\\s*$`, 'u').exec(text);
  if (!m) return undefined;
  const out: ParsedParts = {};
  let pm: boolean | undefined;
  let h12: number | undefined;
  for (const [i, token] of order.entries()) {
    const raw = m[i + 1] ?? '';
    const n = Number(raw);
    switch (token) {
      case 'yyyy':
        out.year = n;
        break;
      case 'YYYY':
        out.weekYear = n;
        break;
      case '{q}':
        out.quarter = n;
        break;
      case 'ww':
        out.week = n;
        break;
      case 'yy':
        {
          const year = expandTwoDigitYear(n, options.twoDigitYear);
          if (year === undefined) return undefined;
          out.year = year;
        }
        break;
      case 'MM':
      case 'M':
        out.month = n;
        break;
      case 'MMMM':
      case 'MMM': {
        const list = monthNames(
          locale,
          token === 'MMMM' ? 'long' : 'short',
        ).map((s) => s.toLowerCase());
        const index = list.indexOf(raw.toLowerCase());
        if (index < 0) return undefined;
        out.month = index + 1;
        break;
      }
      case 'dd':
      case 'd':
        out.day = n;
        break;
      case 'HH':
      case 'H':
        out.hour = n;
        break;
      case 'hh':
      case 'h':
        h12 = n;
        break;
      case 'mm':
        out.minute = n;
        break;
      case 'ss':
        out.second = n;
        break;
      case 'SSS':
        out.millisecond = Number(raw.padEnd(3, '0'));
        break;
      case 'a':
      case 'A': {
        const found = matchMeridiem(raw, locale, options);
        if (found === undefined) return undefined;
        pm = found === 'pm';
        break;
      }
      default:
        break;
    }
  }
  if (h12 !== undefined) {
    if (h12 < 1 || h12 > 12 || pm === undefined) return undefined;
    out.hour = (h12 % 12) + (pm ? 12 : 0);
  }
  return out;
}
