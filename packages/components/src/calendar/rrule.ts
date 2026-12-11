/** Pure RFC 5545 recurrence: parse, validate, expand, summarise, split, import/export. Wall-clock dates (local fields). */

export type CalendarFreq = 'YEARLY' | 'MONTHLY' | 'WEEKLY' | 'DAILY' | 'HOURLY' | 'MINUTELY';
const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

export interface CalendarByDay {
  /** 0 = Sunday. */
  day: number;
  /** 1..5 from the start, -1 last; undefined = every. */
  nth?: number;
}

export interface CalendarRRule {
  freq: CalendarFreq;
  interval: number;
  count?: number;
  /** Inclusive wall-clock end. */
  until?: Date;
  byDay?: CalendarByDay[];
  byMonthDay?: number[];
  byMonth?: number[];
  byYearDay?: number[];
  byWeekNo?: number[];
  bySetPos?: number[];
  wkst: number;
  /** What to do with a day that does not exist in a month. */
  skip: 'omit' | 'backward' | 'forward';
}

export interface CalendarRRuleResult {
  rule: CalendarRRule | null;
  errors: { index: number; length: number; message: string }[];
}

const num = (s: string): number => Number(s);

function parseDate(v: string): Date | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})Z?)?$/.exec(v);
  return m ? new Date(num(m[1] as string), num(m[2] as string) - 1, num(m[3] as string), num(m[4] ?? '0'), num(m[5] ?? '0'), num(m[6] ?? '0')) : null;
}

/** Parses an RRULE value (with or without the `RRULE:` prefix), reporting errors with positions. */
export function calendarParseRRule(text: string): CalendarRRuleResult {
  const errors: CalendarRRuleResult['errors'] = [];
  const body = text.replace(/^RRULE:/i, '');
  const offset = text.length - body.length;
  const rule: Partial<CalendarRRule> & { wkst: number; interval: number; skip: 'omit' | 'backward' | 'forward' } = { interval: 1, wkst: 1, skip: 'omit' };
  let index = offset;
  for (const part of body.split(';')) {
    const at = index;
    index += part.length + 1;
    if (part === '') continue;
    const eq = part.indexOf('=');
    const err = (message: string): void => void errors.push({ index: at, length: part.length, message });
    if (eq < 1) {
      err('expected NAME=VALUE');
      continue;
    }
    const key = part.slice(0, eq).toUpperCase();
    const value = part.slice(eq + 1);
    const ints = (): number[] | null => {
      const list = value.split(',').map((x) => Number(x));
      return list.every((n) => Number.isInteger(n) && n !== 0) ? list : null;
    };
    switch (key) {
      case 'FREQ':
        if (['YEARLY', 'MONTHLY', 'WEEKLY', 'DAILY', 'HOURLY', 'MINUTELY'].includes(value.toUpperCase())) rule.freq = value.toUpperCase() as CalendarFreq;
        else err('unsupported FREQ');
        break;
      case 'INTERVAL':
        if (/^\d+$/.test(value) && num(value) >= 1) rule.interval = num(value);
        else err('INTERVAL must be 1 or more');
        break;
      case 'COUNT':
        if (/^\d+$/.test(value) && num(value) >= 1) rule.count = num(value);
        else err('COUNT must be 1 or more');
        break;
      case 'UNTIL': {
        const d = parseDate(value);
        if (d) rule.until = /T/.test(value) ? d : new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59);
        else err('UNTIL must be YYYYMMDD or YYYYMMDDTHHMMSS[Z]');
        break;
      }
      case 'BYDAY': {
        const list: CalendarByDay[] = [];
        let bad = false;
        for (const item of value.split(',')) {
          const m = /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/i.exec(item);
          if (!m) {
            bad = true;
            break;
          }
          const entry: CalendarByDay = { day: DAYS.indexOf(m[2]!.toUpperCase() as (typeof DAYS)[number]) };
          if (m[1]) entry.nth = num(m[1]);
          list.push(entry);
        }
        if (bad) err('invalid BYDAY');
        else rule.byDay = list;
        break;
      }
      case 'BYMONTHDAY': {
        const l = ints();
        if (l && l.every((n) => Math.abs(n) <= 31)) rule.byMonthDay = l;
        else err('BYMONTHDAY must be -31..-1 or 1..31');
        break;
      }
      case 'BYMONTH': {
        const l = ints();
        if (l && l.every((n) => n >= 1 && n <= 12)) rule.byMonth = l;
        else err('BYMONTH must be 1..12');
        break;
      }
      case 'BYYEARDAY': {
        const l = ints();
        if (l && l.every((n) => Math.abs(n) <= 366)) rule.byYearDay = l;
        else err('BYYEARDAY must be -366..366');
        break;
      }
      case 'BYWEEKNO': {
        const l = ints();
        if (l && l.every((n) => Math.abs(n) <= 53)) rule.byWeekNo = l;
        else err('BYWEEKNO must be -53..53');
        break;
      }
      case 'BYSETPOS': {
        const l = ints();
        if (l) rule.bySetPos = l;
        else err('invalid BYSETPOS');
        break;
      }
      case 'WKST': {
        const i = DAYS.indexOf(value.toUpperCase() as (typeof DAYS)[number]);
        if (i >= 0) rule.wkst = i;
        else err('invalid WKST');
        break;
      }
      case 'X-SKIP':
        if (value === 'OMIT' || value === 'BACKWARD' || value === 'FORWARD') rule.skip = value.toLowerCase() as 'omit' | 'backward' | 'forward';
        else err('X-SKIP must be OMIT, BACKWARD or FORWARD');
        break;
      default:
        err(`unknown part ${key}`);
    }
  }
  if (!rule.freq) errors.push({ index: offset, length: body.length, message: 'FREQ is required' });
  if (rule.count !== undefined && rule.until !== undefined) errors.push({ index: offset, length: body.length, message: 'COUNT and UNTIL cannot both be set' });
  return { rule: errors.length === 0 ? (rule as CalendarRRule) : null, errors };
}

const pad = (n: number, w = 2): string => String(n).padStart(w, '0');
const fmtDate = (d: Date): string => `${pad(d.getFullYear(), 4)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const fmtDateTime = (d: Date): string => `${fmtDate(d)}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;

/** Serialises a rule back to RRULE text. */
export function calendarFormatRRule(rule: CalendarRRule): string {
  const parts = [`FREQ=${rule.freq}`];
  if (rule.interval !== 1) parts.push(`INTERVAL=${rule.interval}`);
  if (rule.count !== undefined) parts.push(`COUNT=${rule.count}`);
  if (rule.until) parts.push(`UNTIL=${fmtDateTime(rule.until)}`);
  if (rule.byMonth) parts.push(`BYMONTH=${rule.byMonth.join(',')}`);
  if (rule.byWeekNo) parts.push(`BYWEEKNO=${rule.byWeekNo.join(',')}`);
  if (rule.byYearDay) parts.push(`BYYEARDAY=${rule.byYearDay.join(',')}`);
  if (rule.byMonthDay) parts.push(`BYMONTHDAY=${rule.byMonthDay.join(',')}`);
  if (rule.byDay) parts.push(`BYDAY=${rule.byDay.map((d) => `${d.nth ?? ''}${DAYS[d.day]}`).join(',')}`);
  if (rule.bySetPos) parts.push(`BYSETPOS=${rule.bySetPos.join(',')}`);
  if (rule.wkst !== 1) parts.push(`WKST=${DAYS[rule.wkst]}`);
  if (rule.skip !== 'omit') parts.push(`X-SKIP=${rule.skip.toUpperCase()}`);
  return parts.join(';');
}

const dim = (y: number, m: number): number => new Date(y, m + 1, 0).getDate();
const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes(), d.getSeconds());
const dayOfYear = (d: Date): number => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 86_400_000) + 1;

/** ISO week number (Monday start, week 1 holds Jan 4). */
function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dow = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dow);
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86_400_000 + 1) / 7);
}

export interface CalendarExpandOptions {
  /** Window `[start, end)` (occurrence starts). */
  from: Date;
  to: Date;
  /** Stop after this many occurrences (safety cap). */
  limit?: number;
  exdates?: readonly Date[];
  rdates?: readonly Date[];
}

/** Candidate dates of one period (month, year or week) filtered by the BY* parts, wall clock. */
function periodDays(rule: CalendarRRule, start: Date, y: number, m: number, weekStart: Date | null): Date[] {
  const t = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate(), start.getHours(), start.getMinutes(), start.getSeconds());
  const out: Date[] = [];
  const monthDays = (yy: number, mm: number): Date[] => {
    const n = dim(yy, mm);
    const list: Date[] = [];
    for (let day = 1; day <= n; day++) list.push(new Date(yy, mm, day));
    return list;
  };
  const matchesDay = (d: Date, scope: 'month' | 'year'): boolean => {
    if (!rule.byDay) return true;
    return rule.byDay.some((b) => {
      if (b.day !== d.getDay()) return false;
      if (b.nth === undefined) return true;
      const pool = (scope === 'month' || rule.byMonth) ? monthDays(d.getFullYear(), d.getMonth()).filter((x) => x.getDay() === b.day) : Array.from({ length: 53 }, (_, i) => new Date(d.getFullYear(), 0, 1 + i * 7)).filter((x) => x.getFullYear() === d.getFullYear());
      if (scope === 'year' && !rule.byMonth) {
        const all: Date[] = [];
        for (let x = new Date(d.getFullYear(), 0, 1); x.getFullYear() === d.getFullYear(); x = addDays(x, 1)) if (x.getDay() === b.day) all.push(x);
        const i = all.findIndex((x) => x.getTime() === d.getTime());
        return b.nth > 0 ? i + 1 === b.nth : all.length - i === -b.nth;
      }
      const i = pool.findIndex((x) => x.getDate() === d.getDate());
      return b.nth > 0 ? i + 1 === b.nth : pool.length - i === -b.nth;
    });
  };
  const monthDayOk = (d: Date): boolean => {
    if (!rule.byMonthDay) return true;
    const n = dim(d.getFullYear(), d.getMonth());
    return rule.byMonthDay.some((x) => (x > 0 ? x === d.getDate() : n + x + 1 === d.getDate()));
  };
  if (rule.freq === 'WEEKLY' && weekStart) {
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      if (rule.byMonth && !rule.byMonth.includes(d.getMonth() + 1)) continue;
      if (!rule.byDay) {
        if (d.getDay() === start.getDay()) out.push(t(d));
      } else if (rule.byDay.some((b) => b.day === d.getDay())) out.push(t(d));
    }
    return out;
  }
  if (rule.freq === 'MONTHLY') {
    for (const d of monthDays(y, m)) {
      if (rule.byMonth && !rule.byMonth.includes(d.getMonth() + 1)) continue;
      if (rule.byMonthDay && !monthDayOk(d)) continue;
      if (rule.byDay && !matchesDay(d, 'month')) continue;
      if (!rule.byMonthDay && !rule.byDay && d.getDate() !== start.getDate()) continue;
      out.push(t(d));
    }
    // Missing start day (e.g. the 31st): apply the skip policy.
    if (!rule.byMonthDay && !rule.byDay && start.getDate() > dim(y, m)) {
      if (rule.skip === 'backward') out.push(t(new Date(y, m, dim(y, m))));
      else if (rule.skip === 'forward') out.push(t(new Date(y, m + 1, 1)));
    }
    return out;
  }
  if (rule.freq === 'YEARLY') {
    const all: Date[] = [];
    for (let d = new Date(y, 0, 1); d.getFullYear() === y; d = addDays(d, 1)) all.push(d);
    const hasBy = rule.byMonth || rule.byMonthDay || rule.byDay || rule.byYearDay || rule.byWeekNo;
    for (const d of all) {
      if (!hasBy) {
        if (d.getMonth() === start.getMonth() && d.getDate() === start.getDate()) out.push(t(d));
        continue;
      }
      if (rule.byMonth && !rule.byMonth.includes(d.getMonth() + 1)) continue;
      if (rule.byYearDay && !rule.byYearDay.some((n) => (n > 0 ? n === dayOfYear(d) : all.length + n + 1 === dayOfYear(d)))) continue;
      if (rule.byWeekNo && !rule.byWeekNo.includes(isoWeek(d))) continue;
      if (rule.byMonthDay && !monthDayOk(d)) continue;
      if (rule.byDay && !matchesDay(d, 'year')) continue;
      if (!rule.byMonth && !rule.byMonthDay && !rule.byYearDay && !rule.byWeekNo && rule.byDay === undefined) continue;
      out.push(t(d));
    }
    if (!hasBy && start.getMonth() === 1 && start.getDate() === 29 && dim(y, 1) === 28) {
      if (rule.skip === 'backward') out.push(t(new Date(y, 1, 28)));
      else if (rule.skip === 'forward') out.push(t(new Date(y, 2, 1)));
    }
    return out;
  }
  return out;
}

/** Expands a rule from `start` into occurrence start times inside the window. */
export function calendarExpandRRule(rule: CalendarRRule, start: Date, options: CalendarExpandOptions): Date[] {
  const limit = options.limit ?? 1000;
  const ex = new Set((options.exdates ?? []).map((d) => d.getTime()));
  const results: Date[] = [];
  let produced = 0;
  const accept = (d: Date): boolean => {
    if (d < start) return false;
    if (rule.until && d > rule.until) return false;
    return true;
  };
  const emit = (d: Date): 'stop' | 'next' => {
    if (rule.count !== undefined && produced >= rule.count) return 'stop';
    produced += 1;
    if (d >= options.to) return 'stop';
    if (d >= options.from && !ex.has(d.getTime())) results.push(d);
    return results.length >= limit ? 'stop' : 'next';
  };
  const guard = 100_000;
  let steps = 0;
  const finish = (): Date[] => {
    for (const r of options.rdates ?? []) if (r >= options.from && r < options.to && !ex.has(r.getTime())) results.push(r);
    results.sort((a, b) => a.getTime() - b.getTime());
    return results.filter((d, i) => i === 0 || d.getTime() !== (results[i - 1] as Date).getTime());
  };
  if (rule.freq === 'MINUTELY' || rule.freq === 'HOURLY' || rule.freq === 'DAILY') {
    const stepMs = rule.freq === 'MINUTELY' ? 60_000 : rule.freq === 'HOURLY' ? 3_600_000 : 0;
    for (let i = 0; steps++ < guard; i++) {
      const d = stepMs ? new Date(start.getTime() + i * stepMs * rule.interval) : addDays(start, i * rule.interval);
      if (!accept(d) && rule.until && d > rule.until) break;
      if (rule.byMonth && !rule.byMonth.includes(d.getMonth() + 1)) continue;
      if (rule.byDay && !rule.byDay.some((b) => b.day === d.getDay())) continue;
      if (rule.byMonthDay && !rule.byMonthDay.some((x) => (x > 0 ? x === d.getDate() : dim(d.getFullYear(), d.getMonth()) + x + 1 === d.getDate()))) continue;
      if (emit(d) === 'stop') break;
    }
    return finish();
  }
  const unit = (i: number): { y: number; m: number; weekStart: Date | null } => {
    if (rule.freq === 'WEEKLY') {
      const lead = (start.getDay() - rule.wkst + 7) % 7;
      const ws = addDays(new Date(start.getFullYear(), start.getMonth(), start.getDate()), -lead + i * 7 * rule.interval);
      return { y: ws.getFullYear(), m: ws.getMonth(), weekStart: ws };
    }
    if (rule.freq === 'MONTHLY') {
      const idx = start.getMonth() + i * rule.interval;
      return { y: start.getFullYear() + Math.floor(idx / 12), m: ((idx % 12) + 12) % 12, weekStart: null };
    }
    return { y: start.getFullYear() + i * rule.interval, m: 0, weekStart: null };
  };
  for (let i = 0; steps++ < guard; i++) {
    const u = unit(i);
    let days = periodDays(rule, start, u.y, u.m, u.weekStart).filter(accept).sort((a, b) => a.getTime() - b.getTime());
    if (rule.bySetPos) days = rule.bySetPos.map((p) => (p > 0 ? days[p - 1] : days[days.length + p])).filter((d): d is Date => d !== undefined).sort((a, b) => a.getTime() - b.getTime());
    let stop = false;
    for (const d of days) {
      if (rule.until && d > rule.until) {
        stop = true;
        break;
      }
      if (emit(d) === 'stop') {
        stop = true;
        break;
      }
    }
    if (stop) break;
    const periodStart = u.weekStart ?? new Date(u.y, rule.freq === 'YEARLY' ? 0 : u.m, 1);
    if (periodStart > options.to) break;
  }
  return finish();
}

export interface CalendarSeries {
  id: string;
  start: Date;
  /** Duration in ms. */
  duration: number;
  rrule: string;
  exdates?: Date[];
  rdates?: Date[];
  /** Overrides keyed by the original start (ms). */
  overrides?: Record<number, { start?: Date; duration?: number; title?: string; cancelled?: boolean }>;
  title?: string;
}

export interface CalendarOccurrence {
  key: string;
  seriesId: string;
  originalStart: Date;
  start: Date;
  end: Date;
  title: string;
  cancelled: boolean;
  isOverride: boolean;
}

/** Stable occurrence identity: series id plus the original start in UTC. */
export function calendarOccurrenceKey(seriesId: string, originalStart: Date): string {
  return `${seriesId}@${originalStart.toISOString()}`;
}

/** Splits a key into its parts; null when malformed. */
export function calendarParseOccurrenceKey(key: string): { seriesId: string; originalStart: Date } | null {
  const i = key.lastIndexOf('@');
  if (i < 1) return null;
  const d = new Date(key.slice(i + 1));
  return Number.isNaN(d.getTime()) ? null : { seriesId: key.slice(0, i), originalStart: d };
}

/** Occurrences of a series in a window with overrides, cancellations and exdates applied. */
export function calendarSeriesOccurrences(series: CalendarSeries, from: Date, to: Date, limit = 1000): CalendarOccurrence[] {
  const parsed = calendarParseRRule(series.rrule);
  if (!parsed.rule) return [];
  const starts = calendarExpandRRule(parsed.rule, series.start, { from: new Date(from.getTime() - Math.max(series.duration, 0)), to, limit, exdates: series.exdates ?? [], rdates: series.rdates ?? [] });
  const out: CalendarOccurrence[] = [];
  for (const original of starts) {
    const o = series.overrides?.[original.getTime()];
    const start = o?.start ?? original;
    const end = new Date(start.getTime() + (o?.duration ?? series.duration));
    if (end <= from || start >= to) continue;
    out.push({ key: calendarOccurrenceKey(series.id, original), seriesId: series.id, originalStart: original, start, end, title: o?.title ?? series.title ?? '', cancelled: o?.cancelled ?? false, isOverride: o !== undefined });
  }
  return out;
}

/** "This and following": truncates the original at `at` and returns the new series starting there. */
export function calendarSplitSeries(series: CalendarSeries, at: Date, patch: Partial<CalendarSeries> = {}): { original: CalendarSeries; following: CalendarSeries } {
  const parsed = calendarParseRRule(series.rrule);
  const rule = parsed.rule;
  const originalRule: CalendarRRule | null = rule ? { ...rule, until: new Date(at.getTime() - 1000) } : null;
  if (originalRule) delete originalRule.count;
  const moved: Record<number, NonNullable<CalendarSeries['overrides']>[number]> = {};
  const kept: Record<number, NonNullable<CalendarSeries['overrides']>[number]> = {};
  for (const [k, v] of Object.entries(series.overrides ?? {})) (Number(k) >= at.getTime() ? moved : kept)[Number(k)] = v;
  const used = rule?.count !== undefined ? calendarExpandRRule(rule, series.start, { from: series.start, to: at }).length : 0;
  const followingRule = rule ? { ...rule, ...(rule.count !== undefined ? { count: Math.max(1, rule.count - used) } : {}) } : null;
  return {
    original: { ...series, rrule: originalRule ? calendarFormatRRule(originalRule) : series.rrule, overrides: kept, exdates: (series.exdates ?? []).filter((d) => d < at), rdates: (series.rdates ?? []).filter((d) => d < at) },
    following: { ...series, id: `${series.id}+${at.getTime()}`, start: at, rrule: followingRule ? calendarFormatRRule(followingRule) : series.rrule, overrides: moved, exdates: (series.exdates ?? []).filter((d) => d >= at), rdates: (series.rdates ?? []).filter((d) => d >= at), ...patch },
  };
}

/** Delete scope: this (EXDATE), this-and-following (UNTIL) or all (null). */
export function calendarDeleteScope(series: CalendarSeries, originalStart: Date, scope: 'this' | 'following' | 'all'): CalendarSeries | null {
  if (scope === 'all') return null;
  if (scope === 'this') return { ...series, exdates: [...(series.exdates ?? []), originalStart] };
  return calendarSplitSeries(series, originalStart).original;
}

/** Marks one occurrence cancelled (kept, but flagged) instead of excluding it. */
export function calendarCancelOccurrence(series: CalendarSeries, originalStart: Date): CalendarSeries {
  const overrides = { ...(series.overrides ?? {}) };
  overrides[originalStart.getTime()] = { ...(overrides[originalStart.getTime()] ?? {}), cancelled: true };
  return { ...series, overrides };
}

/** Applies a change to every occurrence; overrides keep (`keep`) or drop (`reset`) their own values. */
export function calendarEditAll(series: CalendarSeries, patch: Partial<Pick<CalendarSeries, 'title' | 'duration' | 'rrule'>>, overrides: 'keep' | 'reset' = 'keep'): CalendarSeries {
  return { ...series, ...patch, overrides: overrides === 'reset' ? {} : series.overrides ?? {} };
}

const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth'];

/** Natural-language summary, localised for en and es. */
export function calendarSummarizeRRule(rule: CalendarRRule, locale = 'en', start?: Date): string {
  const es = locale.startsWith('es');
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' });
  const dayName = (d: number): string => weekday.format(new Date(2023, 0, 1 + d));
  const list = (items: string[]): string => new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(items);
  const unit: Record<string, [string, string]> = es
    ? { DAILY: ['día', 'días'], WEEKLY: ['semana', 'semanas'], MONTHLY: ['mes', 'meses'], YEARLY: ['año', 'años'], HOURLY: ['hora', 'horas'], MINUTELY: ['minuto', 'minutos'] }
    : { DAILY: ['day', 'days'], WEEKLY: ['week', 'weeks'], MONTHLY: ['month', 'months'], YEARLY: ['year', 'years'], HOURLY: ['hour', 'hours'], MINUTELY: ['minute', 'minutes'] };
  const [one, many] = unit[rule.freq] as [string, string];
  let s = rule.interval === 1 ? (es ? `Cada ${one}` : `Every ${one}`) : es ? `Cada ${rule.interval} ${many}` : `Every ${rule.interval} ${many}`;
  if (rule.byDay) {
    const names = rule.byDay.map((b) => (b.nth === undefined ? dayName(b.day) : `${es ? '' : ordWord(b.nth) + ' '}${dayName(b.day)}`.trim()));
    s += ` ${es ? 'el' : 'on'} ${list(names)}`;
  } else if (rule.byMonthDay) s += ` ${es ? 'el día' : 'on day'} ${rule.byMonthDay.join(', ')}`;
  else if (start && rule.freq === 'WEEKLY') s += ` ${es ? 'el' : 'on'} ${dayName(start.getDay())}`;
  if (rule.count !== undefined) s += es ? `, ${rule.count} veces` : `, ${rule.count} ${rule.count === 1 ? 'time' : 'times'}`;
  if (rule.until) s += `${es ? ', hasta el ' : ', until '}${new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(rule.until)}`;
  return s;
}
function ordWord(n: number): string {
  return n === -1 ? 'last' : n < -1 ? `${ORD[-n] ?? ''} to last` : ORD[n] ?? String(n);
}

/** Quick presets derived from the event start. */
export function calendarRecurrencePresets(start: Date, locale = 'en'): { id: string; label: string; rrule: string }[] {
  const w = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(start);
  const nth = Math.ceil(start.getDate() / 7);
  const last = start.getDate() + 7 > dim(start.getFullYear(), start.getMonth());
  const day = DAYS[start.getDay()];
  const es = locale.startsWith('es');
  return [
    { id: 'none', label: es ? 'No se repite' : 'Does not repeat', rrule: '' },
    { id: 'daily', label: es ? 'Todos los días' : 'Every day', rrule: 'FREQ=DAILY' },
    { id: 'weekly', label: es ? `Cada semana el ${w}` : `Every week on ${w}`, rrule: `FREQ=WEEKLY;BYDAY=${day}` },
    { id: 'monthly', label: es ? `Cada mes el día ${start.getDate()}` : `Every month on day ${start.getDate()}`, rrule: 'FREQ=MONTHLY' },
    { id: 'nth', label: es ? `Cada mes (${nth}º ${w})` : `Monthly on the ${ordWord(last ? -1 : nth)} ${w}`, rrule: `FREQ=MONTHLY;BYDAY=${last ? -1 : nth}${day}` },
    { id: 'yearly', label: es ? 'Cada año' : 'Every year', rrule: 'FREQ=YEARLY' },
    { id: 'weekdays', label: es ? 'Todos los días laborables' : 'Every weekday', rrule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' },
  ];
}

/** Occurrence-count guard for dense series: returns the allowed limit and whether it was hit. */
export function calendarGuardedExpand(rule: CalendarRRule, start: Date, from: Date, to: Date, maxOccurrences = 500, exdates: readonly Date[] = []): { occurrences: Date[]; truncated: boolean } {
  const occurrences = calendarExpandRRule(rule, start, { from, to, limit: maxOccurrences + 1, exdates });
  return { occurrences: occurrences.slice(0, maxOccurrences), truncated: occurrences.length > maxOccurrences };
}

/** Lazy window with a buffer on both sides. */
export function calendarExpansionWindow(range: { start: Date; end: Date }, bufferDays = 7): { from: Date; to: Date } {
  return { from: addDays(range.start, -bufferDays), to: addDays(range.end, bufferDays) };
}

/** Wall-clock start of an occurrence in a zone, converted to a viewer zone's wall clock (DST aware, via Intl). */
export function calendarConvertWall(wall: Date, fromZone: string, toZone: string, gap: 'forward' | 'backward' = 'forward'): Date {
  const parts = (instant: number, zone: string): number => {
    const p: Record<string, string> = {};
    for (const x of new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(instant))) p[x.type] = x.value;
    return Date.UTC(num(p.year as string), num(p.month as string) - 1, num(p.day as string), num(p.hour as string), num(p.minute as string), num(p.second as string));
  };
  const target = Date.UTC(wall.getFullYear(), wall.getMonth(), wall.getDate(), wall.getHours(), wall.getMinutes(), wall.getSeconds());
  let instant = target - (parts(target, fromZone) - target);
  const back = parts(instant, fromZone);
  if (back !== target && gap === 'backward') instant += target - back; // spring-forward gap: 'forward' keeps the shifted instant, 'backward' moves before the gap
  const shown = parts(instant, toZone);
  return new Date(new Date(shown).getUTCFullYear(), new Date(shown).getUTCMonth(), new Date(shown).getUTCDate(), new Date(shown).getUTCHours(), new Date(shown).getUTCMinutes(), new Date(shown).getUTCSeconds());
}

/** iCalendar VEVENT lines for a series. */
export function calendarSeriesToIcs(series: CalendarSeries): string {
  const lines = ['BEGIN:VEVENT', `UID:${series.id}`, `DTSTART:${fmtDateTime(series.start)}`, `DTEND:${fmtDateTime(new Date(series.start.getTime() + series.duration))}`, `SUMMARY:${series.title ?? ''}`, `RRULE:${series.rrule}`];
  for (const d of series.exdates ?? []) lines.push(`EXDATE:${fmtDateTime(d)}`);
  for (const d of series.rdates ?? []) lines.push(`RDATE:${fmtDateTime(d)}`);
  lines.push('END:VEVENT');
  for (const [k, o] of Object.entries(series.overrides ?? {})) {
    const orig = new Date(Number(k));
    const s = o.start ?? orig;
    lines.push('BEGIN:VEVENT', `UID:${series.id}`, `RECURRENCE-ID:${fmtDateTime(orig)}`, `DTSTART:${fmtDateTime(s)}`, `DTEND:${fmtDateTime(new Date(s.getTime() + (o.duration ?? series.duration)))}`, `SUMMARY:${o.title ?? series.title ?? ''}`, ...(o.cancelled ? ['STATUS:CANCELLED'] : []), 'END:VEVENT');
  }
  return lines.join('\r\n');
}

/** Parses VEVENTs with RRULE, EXDATE, RDATE and RECURRENCE-ID overrides into series. */
export function calendarSeriesFromIcs(text: string): CalendarSeries[] {
  const unfolded = text.replace(/\r?\n[ \t]/g, '');
  const events = [...unfolded.matchAll(/BEGIN:VEVENT\r?\n([\s\S]*?)END:VEVENT/g)].map((m) => Object.fromEntries((m[1] as string).split(/\r?\n/).filter(Boolean).map((l) => [l.slice(0, l.indexOf(':')).split(';')[0] as string, l.slice(l.indexOf(':') + 1)] as const)) as Record<string, string>);
  const map = new Map<string, CalendarSeries>();
  for (const e of events) {
    if (e.RRULE === undefined) continue;
    const start = parseDate(e.DTSTART ?? '');
    if (!start) continue;
    const end = parseDate(e.DTEND ?? '') ?? start;
    const series: CalendarSeries = { id: e.UID ?? `s${map.size}`, start, duration: end.getTime() - start.getTime(), rrule: e.RRULE, title: e.SUMMARY ?? '' };
    const ex = (e.EXDATE ?? '').split(',').map(parseDate).filter((d): d is Date => d !== null);
    if (ex.length) series.exdates = ex;
    const rd = (e.RDATE ?? '').split(',').map(parseDate).filter((d): d is Date => d !== null);
    if (rd.length) series.rdates = rd;
    map.set(series.id, series);
  }
  for (const e of events) {
    if (e['RECURRENCE-ID'] === undefined) continue;
    const series = map.get(e.UID ?? '');
    const orig = parseDate(e['RECURRENCE-ID']);
    const s = parseDate(e.DTSTART ?? '');
    if (!series || !orig || !s) continue;
    const dtEnd = parseDate(e.DTEND ?? '') ?? s;
    series.overrides = { ...(series.overrides ?? {}), [orig.getTime()]: { start: s, duration: dtEnd.getTime() - s.getTime(), ...(e.SUMMARY ? { title: e.SUMMARY } : {}), ...(e.STATUS === 'CANCELLED' ? { cancelled: true } : {}) } };
  }
  return [...map.values()];
}
