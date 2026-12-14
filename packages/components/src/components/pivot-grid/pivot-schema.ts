/** Field schema, type inference, calculated fields and date hierarchies. */

export type PivotDataType = 'number' | 'string' | 'boolean' | 'date';
export type PivotArea = 'rows' | 'columns' | 'values' | 'filters';
export type PivotDateLevel = 'year' | 'quarter' | 'month' | 'week' | 'day';
export type WarPivotGridRecord = Record<string, unknown>;

export interface PivotDateHierarchy {
  levels: readonly PivotDateLevel[];
  /** First month (1-12) of the fiscal year. Default 1. */
  fiscalYearStartMonth?: number;
  /** `iso` (ISO 8601) or `locale` (weeks start on `weekStartDay`). */
  weekRule?: 'iso' | 'locale';
  /** 0 = Sunday. Used by the `locale` week rule. */
  weekStartDay?: number;
  /** `UTC` (default), `local` or an IANA zone name. */
  timeZone?: string;
  memberFormat?: (level: PivotDateLevel, member: PivotDateMember) => string;
}

export interface PivotDateMember {
  year: number;
  quarter: number;
  month: number;
  week: number;
  day: number;
}

/** How date members are labelled. */
export interface WarPivotGridDateFormat {
  /** `short`, `medium` or `long` presets of `Intl.DateTimeFormat`. */
  preset?: 'short' | 'medium' | 'long';
  options?: Intl.DateTimeFormatOptions;
  locale?: string;
  /** Applied before grouping, so the member of a day depends on the zone. */
  timeZone?: string;
}

export interface WarPivotGridField {
  /** Groups a date field into one level, e.g. `month` makes `2024-01` members. */
  groupBy?: PivotDateLevel;
  dateFormat?: WarPivotGridDateFormat;
  name: string;
  caption?: string;
  dataType?: PivotDataType;
  format?: unknown;
  allowedAreas?: readonly PivotArea[];
  visible?: boolean;
  calculate?: (record: WarPivotGridRecord) => unknown;
  dependsOn?: readonly string[];
  dateHierarchy?: PivotDateHierarchy;
  sortBy?: 'key' | 'caption' | 'custom';
  sortOrder?: 'asc' | 'desc' | 'none';
  sortMode?: 'label' | 'value' | 'custom' | 'comparator';
  sortByMeasure?: string;
  sortByColumnPath?: readonly string[];
  tieBreaker?: 'label' | 'dataOrder';
  unlistedMembersPosition?: 'first' | 'last';
  comparator?: (
    a: {
      key: string;
      label: string;
      level: string;
      attributes: Readonly<Record<string, unknown>>;
    },
    b: {
      key: string;
      label: string;
      level: string;
      attributes: Readonly<Record<string, unknown>>;
    },
  ) => number;
  /** An initial filter, applied when the fields are set. */
  filter?: unknown;
  /** A locked filter cannot be removed by the UI. */
  filterLocked?: boolean;
  customOrder?: readonly unknown[];
  compare?: (
    a: { key: string; caption: string },
    b: { key: string; caption: string },
  ) => number;
  sortLocale?: string;
  isKey?: boolean;
  displayFolder?: string;
  allowRemove?: boolean;
}

export interface WarPivotGridHierarchy {
  name: string;
  /** Level based: the fields from the top level to the leaf level. */
  levels?: readonly string[];
  /** Parent-child: the field holding the parent key. */
  parentKey?: string;
  /** Parent-child: the field holding this record's own key. */
  childKey?: string;
  hideEmptyLevels?: boolean;
  orphanPolicy?: 'root' | 'drop' | 'error';
}

export interface WarPivotGridInferOptions {
  sampleSize?: number;
  /** Share of sampled values that must fit a type. Default 0.9. */
  threshold?: number;
  dateFormats?: readonly ('iso' | 'us' | 'eu')[];
  numericStrings?: boolean;
}

export interface PivotInferredField {
  type: PivotDataType;
  source: 'inferred' | 'explicit';
  /** Share of sampled values that matched `type`. */
  ratio: number;
  sampled: number;
}

export interface PivotDiagnostic {
  code: string;
  field?: string;
  message: string;
  count?: number;
}

export interface PivotFieldQuality {
  nulls: number;
  invalid: number;
  coerced: number;
}

const ISO =
  /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const SLASH = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const NUMBER = /^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/;
const BOOL = new Set(['true', 'false']);

export function parseDate(
  v: unknown,
  formats: readonly string[] = ['iso'],
): Date | undefined {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? undefined : v;
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (formats.includes('iso') && ISO.test(s)) {
    const d = new Date(
      /[Zz]|[+-]\d{2}:?\d{2}$/.test(s) || s.length === 10 ? s : `${s}Z`,
    );
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  const m = SLASH.exec(s);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const year = Number(m[3]);
    const wantUs = formats.includes('us');
    const wantEu = formats.includes('eu');
    const [month, day] = wantUs ? [a, b] : wantEu ? [b, a] : [0, 0];
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31)
      return new Date(Date.UTC(year, month - 1, day));
  }
  return undefined;
}

/** Parses a numeric string; a locale decimal comma is not accepted. */
export function parseNumeric(v: unknown): number | undefined {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (!NUMBER.test(s)) return undefined;
  const n = Number(s.replaceAll(',', ''));
  return Number.isFinite(n) ? n : undefined;
}

function classify(
  v: unknown,
  o: WarPivotGridInferOptions,
): PivotDataType | 'unsafe' | undefined {
  if (typeof v === 'number')
    return Number.isSafeInteger(v) || !Number.isInteger(v)
      ? 'number'
      : 'unsafe';
  if (typeof v === 'boolean') return 'boolean';
  if (v instanceof Date) return 'date';
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (BOOL.has(s.toLowerCase())) return 'boolean';
  if (parseDate(s, o.dateFormats ?? ['iso'])) return 'date';
  if (o.numericStrings !== false && parseNumeric(s) !== undefined) {
    const n = parseNumeric(s) as number;
    return Number.isInteger(n) && !Number.isSafeInteger(n)
      ? 'unsafe'
      : 'number';
  }
  return 'string';
}

/** Infers every field of `records` from a sample. Deterministic. */
export function inferSchema(
  records: readonly WarPivotGridRecord[],
  explicit: readonly WarPivotGridField[],
  options: WarPivotGridInferOptions = {},
  diagnostics: PivotDiagnostic[] = [],
): Map<string, PivotInferredField> {
  const out = new Map<string, PivotInferredField>();
  const sample = records.slice(0, options.sampleSize ?? 200);
  const names = new Set<string>();
  for (const r of sample) for (const k of Object.keys(r)) names.add(k);
  for (const f of explicit) names.add(f.name);
  const threshold = options.threshold ?? 0.9;
  for (const name of [...names].sort()) {
    const def = explicit.find((f) => f.name === name);
    const counts = new Map<string, number>();
    let seen = 0;
    for (const r of sample) {
      const v = r[name];
      if (v === null || v === undefined || v === '') continue;
      seen += 1;
      const c = classify(v, options) ?? 'string';
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    if (def?.dataType) {
      const ok = counts.get(def.dataType) ?? 0;
      out.set(name, {
        type: def.dataType,
        source: 'explicit',
        ratio: seen ? ok / seen : 0,
        sampled: seen,
      });
      continue;
    }
    if (def?.calculate) {
      out.set(name, {
        type: 'number',
        source: 'inferred',
        ratio: 1,
        sampled: 0,
      });
      continue;
    }
    if (!seen) {
      out.set(name, {
        type: 'string',
        source: 'inferred',
        ratio: 0,
        sampled: 0,
      });
      continue;
    }
    const unsafe = counts.get('unsafe') ?? 0;
    if (unsafe)
      diagnostics.push({
        code: 'unsafe-integer',
        field: name,
        message: `Field "${name}" holds integers beyond the safe range; treated as string`,
        count: unsafe,
      });
    let best: PivotDataType = 'string';
    let bestN = -1;
    for (const t of ['number', 'date', 'boolean', 'string'] as const) {
      const n = counts.get(t) ?? 0;
      if (n > bestN) {
        best = t;
        bestN = n;
      }
    }
    const ratio = bestN / seen;
    if (unsafe || (counts.size > 1 && ratio < threshold)) {
      if (!unsafe)
        diagnostics.push({
          code: 'mixed-types',
          field: name,
          message: `Field "${name}" has mixed values (${Math.round(ratio * 100)}% ${best}); classified as string`,
          count: seen - bestN,
        });
      out.set(name, {
        type: 'string',
        source: 'inferred',
        ratio: (counts.get('string') ?? 0) / seen,
        sampled: seen,
      });
    } else
      out.set(name, { type: best, source: 'inferred', ratio, sampled: seen });
  }
  return out;
}

/** Orders calculated fields so dependencies come first; reports cycles. */
export function orderCalculated(
  fields: readonly WarPivotGridField[],
  diagnostics: PivotDiagnostic[],
): { order: WarPivotGridField[]; broken: Set<string> } {
  const calc = new Map(
    fields.filter((f) => f.calculate).map((f) => [f.name, f]),
  );
  const order: WarPivotGridField[] = [];
  const broken = new Set<string>();
  const state = new Map<string, 1 | 2>();
  const visit = (name: string, stack: string[]): boolean => {
    const f = calc.get(name);
    if (!f) return true;
    if (state.get(name) === 2) return !broken.has(name);
    if (state.get(name) === 1) {
      for (const s of stack.slice(stack.indexOf(name))) broken.add(s);
      diagnostics.push({
        code: 'circular-dependency',
        field: name,
        message: `Circular dependsOn: ${[...stack.slice(stack.indexOf(name)), name].join(' > ')}`,
      });
      return false;
    }
    state.set(name, 1);
    let ok = true;
    for (const d of f.dependsOn ?? [])
      if (!visit(d, [...stack, name])) ok = false;
    state.set(name, 2);
    if (!ok) broken.add(name);
    order.push(f);
    return ok;
  };
  for (const name of calc.keys()) visit(name, []);
  return { order, broken };
}

// ---------------------------------------------------------------- dates

const zoneFormatters = new Map<string, Intl.DateTimeFormat>();

/** Calendar parts of `d` in `timeZone`. */
export function zonedParts(
  d: Date,
  timeZone = 'UTC',
): { year: number; month: number; day: number; weekday: number } {
  if (timeZone === 'UTC')
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      weekday: d.getUTCDay(),
    };
  if (timeZone === 'local')
    return {
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      weekday: d.getDay(),
    };
  let f = zoneFormatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    zoneFormatters.set(timeZone, f);
  }
  const p = Object.fromEntries(
    f.formatToParts(d).map((x) => [x.type, Number(x.value)]),
  ) as Record<string, number>;
  const year = p['year'] ?? 1970;
  const month = p['month'] ?? 1;
  const day = p['day'] ?? 1;
  return {
    year,
    month,
    day,
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  };
}

/** ISO 8601 week number and week year. */
export function isoWeek(
  year: number,
  month: number,
  day: number,
): { week: number; weekYear: number } {
  const d = new Date(Date.UTC(year, month - 1, day));
  const dow = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dow);
  const weekYear = d.getUTCFullYear();
  const start = Date.UTC(weekYear, 0, 1);
  return {
    week: Math.ceil(((d.getTime() - start) / 86400000 + 1) / 7),
    weekYear,
  };
}

/** The member of every level for one date. */
export function dateMember(d: Date, h: PivotDateHierarchy): PivotDateMember {
  const { year, month, day, weekday } = zonedParts(d, h.timeZone);
  const start = h.fiscalYearStartMonth ?? 1;
  const fiscalYear = start > 1 && month < start ? year - 1 : year;
  const offset = (month - start + 12) % 12;
  let week: number;
  if ((h.weekRule ?? 'iso') === 'iso') week = isoWeek(year, month, day).week;
  else {
    const first = new Date(Date.UTC(year, 0, 1)).getUTCDay();
    const dayOfYear = Math.round(
      (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86400000,
    );
    const ws = h.weekStartDay ?? 0;
    week = Math.floor((dayOfYear + ((first - ws + 7) % 7)) / 7) + 1;
  }
  void weekday;
  return {
    year: fiscalYear,
    quarter: Math.floor(offset / 3) + 1,
    month: offset + 1,
    week,
    day,
  };
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** Key, label and chronological sort value of one level. */
export function dateLevelInfo(
  level: PivotDateLevel,
  m: PivotDateMember,
  h: PivotDateHierarchy,
): { key: string; label: string; sort: number } {
  const start = h.fiscalYearStartMonth ?? 1;
  const pad = (n: number) => String(n).padStart(2, '0');
  const custom = h.memberFormat?.(level, m);
  switch (level) {
    case 'year':
      return {
        key: String(m.year),
        label: custom ?? (start > 1 ? `FY${m.year}` : String(m.year)),
        sort: m.year,
      };
    case 'quarter':
      return {
        key: `Q${m.quarter}`,
        label: custom ?? `Q${m.quarter}`,
        sort: m.quarter,
      };
    case 'month': {
      const cal = (m.month - 1 + start - 1) % 12;
      return {
        key: pad(cal + 1),
        label: custom ?? MONTHS[cal] ?? '',
        sort: m.month,
      };
    }
    case 'week':
      return {
        key: `W${pad(m.week)}`,
        label: custom ?? `W${pad(m.week)}`,
        sort: m.week,
      };
    default:
      return { key: pad(m.day), label: custom ?? pad(m.day), sort: m.day };
  }
}
