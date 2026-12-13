/**
 * WarPivotGrid internationalisation (A12): locale packs, Intl formatting,
 * date and fiscal grouping, collation, bidi isolation and locale-faithful export.
 * Everything runs offline on the platform Intl APIs; nothing is fetched.
 */
import {
  A11Y_EN,
  formatA11y,
  isRtlLocale,
  registerA11yLocale,
} from './pivot-a11.js';

export type WarPivotGridLocalePack = Record<string, string>;

/** UI strings of the default (English) pack: the accessibility keys plus the chrome. */
export const DEFAULT_LOCALE_PACK: WarPivotGridLocalePack = {
  ...A11Y_EN,
  columns: 'Columns',
  values: 'Values',
  filters: 'Filters',
  search: 'Search',
  noData: 'No data',
  apply: 'Apply',
  cancel: 'Cancel',
  clear: 'Clear',
  selectAll: 'Select all',
  fieldList: 'Field list',
  loading: 'Loading',
  copied: 'Copied',
};

export const localeKeys: readonly string[] = Object.keys(DEFAULT_LOCALE_PACK);

const PACKS = new Map<string, WarPivotGridLocalePack>([
  ['en', DEFAULT_LOCALE_PACK],
]);

/** Registers a pack in the process; partial packs fall back key by key. */
export function registerLocalePack(
  code: string,
  pack: Partial<WarPivotGridLocalePack>,
): void {
  const key = code.toLowerCase();
  PACKS.set(key, {
    ...(PACKS.get(key) ?? {}),
    ...(pack as WarPivotGridLocalePack),
  });
  registerA11yLocale(code, pack);
}

export function hasLocalePack(code: string): boolean {
  return PACKS.has(code.toLowerCase());
}

export function localeChain(
  locale: string,
  fallbacks: readonly string[] = [],
): string[] {
  const out: string[] = [];
  const add = (c: string): void => {
    const l = c.toLowerCase();
    if (!out.includes(l)) out.push(l);
  };
  add(locale);
  const base = locale.split('-')[0] as string;
  add(base);
  for (const f of fallbacks) add(f);
  add('en');
  return out;
}

export interface WarPivotGridPseudoOptions {
  expansion?: number;
}

const ACCENTS: Record<string, string> = {
  a: 'à',
  b: 'ƀ',
  c: 'ç',
  d: 'đ',
  e: 'é',
  f: 'ƒ',
  g: 'ĝ',
  h: 'ĥ',
  i: 'î',
  j: 'ĵ',
  k: 'ķ',
  l: 'ļ',
  m: 'ṁ',
  n: 'ñ',
  o: 'ö',
  p: 'þ',
  q: 'ƣ',
  r: 'ŕ',
  s: 'š',
  t: 'ţ',
  u: 'û',
  v: 'ṽ',
  w: 'ŵ',
  x: 'ẋ',
  y: 'ý',
  z: 'ž',
};

/** qps-ploc: accented, expanded, bracketed; placeholders stay intact. */
export function pseudoLocalize(
  text: string,
  mirrored = false,
  expansion = 0.3,
): string {
  let out = '';
  let depth = 0;
  for (const ch of text) {
    if (ch === '{') depth += 1;
    if (depth === 0)
      out += ACCENTS[ch.toLowerCase()]
        ? ch === ch.toUpperCase()
          ? (ACCENTS[ch.toLowerCase()] as string).toUpperCase()
          : (ACCENTS[ch] as string)
        : ch;
    else out += ch;
    if (ch === '}') depth = Math.max(0, depth - 1);
  }
  const pad = '~'.repeat(Math.max(0, Math.ceil(text.length * expansion)));
  const body = `[${out}${pad}]`;
  return mirrored ? `‮${body}‬` : body;
}

export interface WarPivotGridTextOptions {
  locale: string;
  fallbackLocales?: readonly string[];
  overrides?: Partial<Record<string, string>>;
  missingKeyHandler?: (key: string, locale: string) => string | undefined;
  pseudo?: WarPivotGridPseudoOptions;
}

/** Resolves keys through overrides, the locale chain and the English pack. */
export class WarPivotGridTexts {
  readonly missing = new Set<string>();
  constructor(private opts: WarPivotGridTextOptions) {}
  configure(opts: WarPivotGridTextOptions): void {
    this.opts = opts;
  }
  get locale(): string {
    return this.opts.locale;
  }

  text(key: string, params: Record<string, string | number> = {}): string {
    const o = this.opts;
    const loc = o.locale.toLowerCase();
    const pseudo = loc === 'qps-ploc' || loc === 'qps-plocm';
    const chain = pseudo ? ['en'] : localeChain(o.locale, o.fallbackLocales);
    let template = o.overrides?.[key];
    if (template === undefined)
      for (const c of chain) {
        const t = PACKS.get(c)?.[key];
        if (t !== undefined) {
          template = t;
          break;
        }
      }
    if (template === undefined) {
      this.missing.add(key);
      const handled = o.missingKeyHandler?.(key, o.locale);
      return handled ?? key;
    }
    const formatLocale = pseudo ? 'en' : o.locale;
    const out = formatA11y(template, params, safeLocale(formatLocale));
    return pseudo
      ? pseudoLocalize(out, loc === 'qps-plocm', o.pseudo?.expansion ?? 0.3)
      : out;
  }

  keys(): string[] {
    return [...this.missing];
  }
}

function safeLocale(l: string): string {
  try {
    return Intl.getCanonicalLocales(l)[0] ?? 'en';
  } catch {
    return 'en';
  }
}

/* ------------------------------ numbers ----------------------------- */

export interface WarPivotGridFormatOptions extends Intl.NumberFormatOptions {
  numberingSystem?: string;
}

const NF = new Map<string, Intl.NumberFormat>();

export function formatNumberValue(
  value: number | null | undefined,
  locale: string | undefined,
  o: WarPivotGridFormatOptions = {},
  warn?: (m: string) => void,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  const loc = safeLocale(locale ?? 'en');
  const sig = `${loc}|${JSON.stringify(o)}`;
  let f = NF.get(sig);
  if (!f) {
    try {
      f = new Intl.NumberFormat(loc, o);
    } catch (e) {
      warn?.(`Invalid number format options: ${(e as Error).message}`);
      f = new Intl.NumberFormat(loc);
    }
    NF.set(sig, f);
  }
  return f.format(value);
}

/** Digits of other numbering systems mapped to ASCII, for parsing and copy. */
export function toAsciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (d) => {
    const cp = d.codePointAt(0) as number;
    for (let zero = cp; zero > cp - 10; zero -= 1) {
      if (!/\p{Nd}/u.test(String.fromCodePoint(zero - 1)))
        return String(cp - zero);
    }
    return d;
  });
}

/* ------------------------------- dates ------------------------------ */

export type WarPivotGridDateGrouping =
  | 'year'
  | 'quarter'
  | 'month'
  | 'week'
  | 'day'
  | 'weekday'
  | 'fiscalYear'
  | 'fiscalQuarter';

export function dateGroupLabel(
  date: Date,
  grouping: WarPivotGridDateGrouping,
  locale: string | undefined,
  o: {
    timeZone?: string;
    dateFormatOptions?: Intl.DateTimeFormatOptions;
    weekLabel?: (n: number) => string;
  } = {},
): string {
  const loc = safeLocale(locale ?? 'en');
  const tz = o.timeZone ?? 'UTC';
  const fmt = (opts: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(loc, {
      timeZone: tz,
      ...opts,
      ...o.dateFormatOptions,
    }).format(date);
  switch (grouping) {
    case 'year':
      return fmt({ year: 'numeric' });
    case 'month':
      return fmt({ month: 'long' });
    case 'day':
      return fmt({ day: 'numeric', month: 'short' });
    case 'weekday':
      return fmt({ weekday: 'long' });
    case 'quarter':
      return `Q${Math.floor(new Date(date.toLocaleString('en-US', { timeZone: tz })).getMonth() / 3) + 1}`;
    default:
      return fmt({ year: 'numeric', month: 'short' });
  }
}

/** Month names of a locale, January first. */
export function monthNames(
  locale: string | undefined,
  width: 'long' | 'short' = 'long',
): string[] {
  const f = new Intl.DateTimeFormat(safeLocale(locale ?? 'en'), {
    month: width,
    timeZone: 'UTC',
  });
  return Array.from({ length: 12 }, (_u, m) =>
    f.format(new Date(Date.UTC(2021, m, 15))),
  );
}

/** First day of the week of a locale: 1 = Monday .. 7 = Sunday. */
export function localeWeekStart(locale: string | undefined): number {
  try {
    const l = new Intl.Locale(safeLocale(locale ?? 'en')) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info) return info.firstDay;
  } catch {
    /* fall through */
  }
  const region = (locale ?? 'en').split('-')[1]?.toUpperCase();
  return ['US', 'CA', 'MX', 'BR', 'JP', 'IL', 'AU', 'IN'].includes(
    region ?? '',
  ) || !region
    ? 7
    : 1;
}

const DAY = 86_400_000;

/** Week number: ISO (Monday, week 1 holds Jan 4) or US (Sunday, week 1 holds Jan 1). */
export function weekNumber(
  date: Date,
  weekStart: number,
  numbering: 'iso' | 'us' | 'locale' = 'locale',
): number {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const iso =
    numbering === 'iso' || (numbering === 'locale' && weekStart === 1);
  if (iso) {
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const y0 = Date.UTC(d.getUTCFullYear(), 0, 1);
    return Math.ceil(((d.getTime() - y0) / DAY + 1) / 7);
  }
  const jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const offset =
    weekStart === 7 ? jan1.getUTCDay() : (jan1.getUTCDay() + 6) % 7;
  const dayOfYear = Math.floor((d.getTime() - jan1.getTime()) / DAY);
  return Math.floor((dayOfYear + offset) / 7) + 1;
}

/** Start of the week containing the date. */
export function weekStartDate(date: Date, weekStart: number): Date {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = d.getUTCDay() || 7;
  const back = (day - weekStart + 7) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  return d;
}

/* ------------------------------ fiscal ------------------------------ */

export interface WarPivotGridFiscalCalendar {
  type?: 'standard' | 'retail';
  /** 1-12; the first month of the fiscal year. */
  startMonth?: number;
  /** Label the year by the calendar year in which it starts or ends. */
  yearLabeling?: 'start' | 'end';
  /** Retail: weeks per period in a quarter, such as 4-4-5. */
  pattern?: readonly [number, number, number];
  /** Retail: the fiscal year ends on this weekday (0 = Sunday) nearest or last in `month`. */
  yearEnd?: { month: number; weekday: number; rule?: 'last' | 'nearest' };
  leapWeekRule?: 'append' | 'none';
  periods?: readonly { name: string; weeks: number }[];
}

export function fiscalYearOf(
  date: Date,
  c: WarPivotGridFiscalCalendar = {},
): number {
  const start = c.startMonth ?? 1;
  const m = date.getUTCMonth() + 1;
  const y = date.getUTCFullYear();
  const startsYear = m >= start ? y : y - 1;
  if (start === 1) return y;
  return (c.yearLabeling ?? 'end') === 'start' ? startsYear : startsYear + 1;
}

export function fiscalQuarterOf(
  date: Date,
  c: WarPivotGridFiscalCalendar = {},
): number {
  const start = c.startMonth ?? 1;
  const m = date.getUTCMonth();
  return Math.floor(((m - (start - 1) + 12) % 12) / 3) + 1;
}

/** The last day of the retail fiscal year that ends in `year`. */
export function retailYearEnd(
  year: number,
  c: WarPivotGridFiscalCalendar,
): Date {
  const ye = c.yearEnd ?? { month: 1, weekday: 6, rule: 'last' };
  const month = ye.month - 1;
  const monthEnd = new Date(Date.UTC(year, month + 1, 0));
  if ((ye.rule ?? 'last') === 'last') {
    const back = (monthEnd.getUTCDay() - ye.weekday + 7) % 7;
    return new Date(monthEnd.getTime() - back * DAY);
  }
  const target = new Date(Date.UTC(year, month + 1, 0));
  let best = target;
  for (let i = -3; i <= 3; i++) {
    const d = new Date(target.getTime() + i * DAY);
    if (
      d.getUTCDay() === ye.weekday &&
      Math.abs(i) <= Math.abs((best.getTime() - target.getTime()) / DAY)
    )
      best = d;
  }
  return best;
}

export interface WarPivotGridRetailPosition {
  fiscalYear: number;
  quarter: number;
  period: number;
  week: number;
  leapWeek: boolean;
}

/** Position of a date in a 4-4-5 style calendar (the year ends on its end weekday). */
export function retailPosition(
  date: Date,
  c: WarPivotGridFiscalCalendar,
): WarPivotGridRetailPosition {
  const pattern = c.pattern ?? [4, 4, 5];
  const d = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  let fy = date.getUTCFullYear() + 1;
  while (retailYearEnd(fy - 1, c).getTime() >= d) fy -= 1;
  while (retailYearEnd(fy, c).getTime() < d) fy += 1;
  const prevEnd = retailYearEnd(fy - 1, c).getTime();
  const weeks = Math.round(
    (retailYearEnd(fy, c).getTime() - prevEnd) / DAY / 7,
  );
  const w = Math.floor((d - prevEnd - DAY) / DAY / 7) + 1;
  const perQuarter = pattern[0] + pattern[1] + pattern[2];
  const leap =
    weeks === 53 && w === 53 && (c.leapWeekRule ?? 'append') === 'append';
  const wk = Math.min(w, 52);
  const quarter = leap ? 4 : Math.min(4, Math.floor((wk - 1) / perQuarter) + 1);
  let inQ = leap ? perQuarter + 1 : wk - (quarter - 1) * perQuarter;
  let period = 0;
  for (const len of pattern) {
    period += 1;
    if (inQ <= len) break;
    inQ -= len;
    if (period === 3) break;
  }
  return {
    fiscalYear: fy,
    quarter,
    period: (quarter - 1) * 3 + period,
    week: w,
    leapWeek: leap,
  };
}

/* ----------------------------- collation ---------------------------- */

export interface WarPivotGridCollatorOptions {
  sensitivity?: Intl.CollatorOptions['sensitivity'];
  numeric?: boolean;
  caseFirst?: 'upper' | 'lower' | 'false';
}

export function memberCollator(
  locale: string | undefined,
  o: WarPivotGridCollatorOptions = {},
): Intl.Collator {
  return new Intl.Collator(safeLocale(locale ?? 'en'), {
    sensitivity: o.sensitivity ?? 'variant',
    numeric: o.numeric ?? false,
    caseFirst: o.caseFirst ?? 'false',
  });
}

export function sortMembersByLocale(
  labels: readonly string[],
  locale: string | undefined,
  o: WarPivotGridCollatorOptions = {},
  direction: 'asc' | 'desc' = 'asc',
): string[] {
  const c = memberCollator(locale, o);
  const sorted = [...labels].sort((a, b) => c.compare(a, b));
  return direction === 'desc' ? sorted.reverse() : sorted;
}

/* ------------------------------- bidi ------------------------------- */

const RTL_CHAR = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const LTR_CHAR = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;

export function detectTextDirection(text: string): 'ltr' | 'rtl' | 'neutral' {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LTR_CHAR.test(ch)) return 'ltr';
  }
  return 'neutral';
}

const FSI = '⁨';
const PDI = '⁩';
const LRI = '⁦';
const RLI = '⁧';

/** Wraps a member in directional isolates so it cannot reorder its neighbours. */
export function isolateBidi(
  text: string,
  direction: 'auto' | 'ltr' | 'rtl' = 'auto',
): string {
  if (!text) return text;
  if (/[⁦-⁩]/.test(text.charAt(0)) && text.endsWith(PDI)) return text;
  const open = direction === 'ltr' ? LRI : direction === 'rtl' ? RLI : FSI;
  return `${open}${text}${PDI}`;
}

export function needsBidiIsolation(text: string): boolean {
  return RTL_CHAR.test(text) || /[‎‏]/.test(text);
}

/* ------------------------------ search ------------------------------ */

export function matchMember(
  label: string,
  query: string,
  o: {
    locale?: string;
    sensitivity?: Intl.CollatorOptions['sensitivity'];
    mode?: 'contains' | 'startsWith';
  } = {},
): boolean {
  if (!query) return true;
  const c = memberCollator(o.locale, { sensitivity: o.sensitivity ?? 'base' });
  const q = toAsciiDigits(query);
  const l = toAsciiDigits(label);
  const n = [...q].length;
  const chars = [...l];
  if ((o.mode ?? 'contains') === 'startsWith')
    return c.compare(chars.slice(0, n).join(''), q) === 0;
  for (let i = 0; i + n <= chars.length; i++)
    if (c.compare(chars.slice(i, i + n).join(''), q) === 0) return true;
  return false;
}

/* ------------------------------ export ------------------------------ */

export interface WarPivotGridLocaleExport {
  csvDelimiter: string;
  includeBom: boolean;
  sheetDirection: 'ltr' | 'rtl';
  decimal: string;
}

export function localeExportDefaults(
  locale: string | undefined,
  o: Partial<WarPivotGridLocaleExport> = {},
): WarPivotGridLocaleExport {
  const decimal =
    new Intl.NumberFormat(safeLocale(locale ?? 'en'))
      .formatToParts(1.5)
      .find((p) => p.type === 'decimal')?.value ?? '.';
  return {
    decimal,
    csvDelimiter: o.csvDelimiter ?? (decimal === ',' ? ';' : ','),
    includeBom: o.includeBom ?? false,
    sheetDirection: o.sheetDirection ?? (isRtlLocale(locale) ? 'rtl' : 'ltr'),
  };
}

/** Quotes one CSV field for the chosen delimiter. */
export function csvField(v: string, delimiter: string): string {
  return v.includes(delimiter) || /["\n\r]/.test(v)
    ? `"${v.replace(/"/g, '""')}"`
    : v;
}

export interface WarPivotGridI18nOptions {
  localeOverrides?: Partial<Record<string, string>>;
  fallbackLocales?: readonly string[];
  missingKeyHandler?: (key: string, locale: string) => string | undefined;
  pseudoLocale?: WarPivotGridPseudoOptions;
  /** Format options per measure id. */
  formatOptions?: Record<string, WarPivotGridFormatOptions>;
  numberingSystem?: string;
  weekStart?: number | 'locale';
  weekNumbering?: 'iso' | 'us' | 'locale';
  fiscalCalendar?: WarPivotGridFiscalCalendar;
  timeZone?: string;
  dateFormatOptions?: Intl.DateTimeFormatOptions;
  collator?: WarPivotGridCollatorOptions;
  bidiIsolation?: boolean;
  searchSensitivity?: Intl.CollatorOptions['sensitivity'];
  searchLocale?: string;
  matchMode?: 'contains' | 'startsWith';
  /** Loads a pack from a bundled module or a local asset; never a telemetry call. */
  localeLoader?: (code: string) => Promise<Partial<WarPivotGridLocalePack>>;
  export?: Partial<WarPivotGridLocaleExport>;
}
