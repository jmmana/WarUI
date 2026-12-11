/**
 * Date adapter layer. Values cross the adapter boundary as ISO days (YYYY-MM-DD) so any date
 * library can sit behind it. The named adapters (temporal, date-fns, dayjs, luxon) are Intl-backed
 * stand-ins that carry each library's value kind, format syntax and capability flags; swapping in
 * the real library only means replacing the arithmetic primitives.
 */
import { calendarMonthLength, calendarSupported } from './calendar-engine.js';
import { conformanceReport } from './overlay-layers.js';
import { startOfDay } from './zones.js';

const DAY = 86_400_000;
const wall = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const iso = (w: number): string => new Date(w).toISOString().slice(0, 10);

export type AdapterId = 'native' | 'temporal' | 'date-fns' | 'dayjs' | 'luxon';
export interface AdapterCapabilities {
  timeZones: boolean;
  calendars: boolean;
  subMillisecond: boolean;
}
export interface DateAdapter {
  id: AdapterId;
  valueKind: string;
  locale: string;
  zone: string;
  calendar: string;
  capabilities: AdapterCapabilities;
  formatTokenMap: Record<string, string>;
  requiredPlugins: string[];
  setLocale(locale: string): DateAdapter;
  withCalendar(calendar: string): DateAdapter;
  startOfMonth(d: string): string;
  endOfMonth(d: string): string;
  addDays(d: string, n: number): string;
  getDaysInMonth(d: string): number;
  isBefore(a: string, b: string): boolean;
  isAfter(a: string, b: string): boolean;
  isSameDay(a: string, b: string): boolean;
  diffInCalendarDays(a: string, b: string): number;
  getMonthNames(): string[];
  getWeekdayNames(): string[];
  getWeekStart(): number;
  getWeek(d: string): number;
  format(d: string, pattern: string): string;
  parse(text: string, pattern: string): string | null;
  startOfDay(d: string): { instant: number | null; skipped: boolean };
}

export interface AdapterOptions {
  locale?: string;
  zone?: string;
  calendar?: string;
  weekStartsOn?: number;
}

const KIND: Record<
  AdapterId,
  {
    valueKind: string;
    caps: AdapterCapabilities;
    map: Record<string, string>;
    plugins: string[];
  }
> = {
  native: {
    valueKind: 'Date',
    caps: { timeZones: true, calendars: true, subMillisecond: false },
    map: { YYYY: 'yyyy', MM: 'MM', DD: 'dd' },
    plugins: [],
  },
  temporal: {
    valueKind: 'Temporal.PlainDate',
    caps: { timeZones: true, calendars: true, subMillisecond: true },
    map: { YYYY: 'yyyy', MM: 'MM', DD: 'dd' },
    plugins: [],
  },
  'date-fns': {
    valueKind: 'Date',
    caps: { timeZones: false, calendars: false, subMillisecond: false },
    map: { YYYY: 'yyyy', MM: 'MM', DD: 'dd' },
    plugins: [],
  },
  dayjs: {
    valueKind: 'Dayjs',
    caps: { timeZones: false, calendars: false, subMillisecond: false },
    map: { YYYY: 'YYYY', MM: 'MM', DD: 'DD' },
    plugins: ['customParseFormat', 'weekOfYear', 'localeData'],
  },
  luxon: {
    valueKind: 'DateTime',
    caps: { timeZones: true, calendars: false, subMillisecond: true },
    map: { YYYY: 'yyyy', MM: 'LL', DD: 'dd' },
    plugins: [],
  },
};

/** Neutral tokens (YYYY, MM, DD, MMMM) mapped to the library syntax; one inputFormat displays the same everywhere. */
export function neutralToNative(
  pattern: string,
  adapter: Pick<DateAdapter, 'formatTokenMap'>,
): string {
  return pattern.replace(
    /YYYY|MMMM|MM|DD/g,
    (t) => adapter.formatTokenMap[t] ?? t,
  );
}

export function createDateAdapter(
  id: AdapterId = 'native',
  options: AdapterOptions = {},
  loadedPlugins?: string[],
): DateAdapter {
  const kind = KIND[id];
  const missing = kind.plugins.filter(
    (p) => !(loadedPlugins ?? kind.plugins).includes(p),
  );
  if (missing.length)
    throw new Error(`dayjs plugins missing: ${missing.join(', ')}`);
  const locale = options.locale ?? 'en-US';
  const calendar = options.calendar ?? 'gregory';
  const zone = options.zone ?? 'UTC';
  const caps = kind.caps;
  const weekStart =
    options.weekStartsOn ??
    (
      new Intl.Locale(locale) as unknown as {
        weekInfo?: { firstDay: number };
        getWeekInfo?: () => { firstDay: number };
      }
    ).getWeekInfo?.().firstDay ??
    1;
  const monthLength = (d: string): number =>
    calendar === 'gregory'
      ? new Date(
          Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)), 0),
        ).getUTCDate()
      : calendarMonthLength(wall(d), calendar);
  const names = (
    opts: Intl.DateTimeFormatOptions,
    count: number,
    base: (i: number) => number,
  ) =>
    Array.from({ length: count }, (_, i) =>
      new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts }).format(
        new Date(base(i)),
      ),
    );
  const self: DateAdapter = {
    id,
    valueKind: kind.valueKind,
    locale,
    zone,
    calendar,
    capabilities: caps,
    formatTokenMap: kind.map,
    requiredPlugins: kind.plugins,
    setLocale: (l) =>
      createDateAdapter(id, { ...options, locale: l }, loadedPlugins),
    withCalendar: (c) => {
      if (!caps.calendars)
        throw new Error(`${id} adapter does not support calendars`);
      if (!calendarSupported(c)) throw new Error(`unknown calendar ${c}`);
      return createDateAdapter(id, { ...options, calendar: c }, loadedPlugins);
    },
    startOfMonth: (d) => `${d.slice(0, 7)}-01`,
    endOfMonth: (d) =>
      `${d.slice(0, 7)}-${String(new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)), 0)).getUTCDate()).padStart(2, '0')}`,
    addDays: (d, n) => iso(wall(d) + n * DAY),
    getDaysInMonth: monthLength,
    isBefore: (a, b) => a < b,
    isAfter: (a, b) => a > b,
    isSameDay: (a, b) => a === b,
    diffInCalendarDays: (a, b) => Math.round((wall(a) - wall(b)) / DAY),
    getMonthNames: () =>
      names({ month: 'long' }, 12, (i) => Date.UTC(2024, i, 1)),
    getWeekdayNames: () =>
      names({ weekday: 'long' }, 7, (i) => Date.UTC(2024, 0, 7 + i)),
    getWeekStart: () => weekStart % 7,
    getWeek: (d) => {
      const w = wall(d);
      const thursday = w - ((new Date(w).getUTCDay() + 6) % 7) * DAY + 3 * DAY;
      return (
        Math.floor(
          (thursday - Date.UTC(new Date(thursday).getUTCFullYear(), 0, 1)) /
            DAY /
            7,
        ) + 1
      );
    },
    format: (d, pattern) => {
      const monthLong = names({ month: 'long' }, 12, (i) =>
        Date.UTC(2024, i, 1),
      )[Number(d.slice(5, 7)) - 1]!;
      return pattern.replace(
        /YYYY|MMMM|MM|DD/g,
        (t) =>
          ({
            YYYY: d.slice(0, 4),
            MM: d.slice(5, 7),
            DD: d.slice(8, 10),
            MMMM: monthLong,
          })[t]!,
      );
    },
    parse: (text, pattern) => {
      const order = [...pattern.matchAll(/YYYY|MM|DD/g)].map((m) => m[0]);
      const re = new RegExp(
        '^' +
          pattern
            .replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
            .replace('YYYY', '(\\d{4})')
            .replace('MM', '(\\d{2})')
            .replace('DD', '(\\d{2})') +
          '$',
      );
      const m = re.exec(text.trim());
      if (!m) return null;
      const parts: Record<string, string> = {};
      order.forEach((t, i) => (parts[t] = m[i + 1]!));
      const out = `${parts['YYYY']}-${parts['MM']}-${parts['DD']}`;
      return iso(wall(out)) === out ? out : null;
    },
    startOfDay: (d) => {
      if (!caps.timeZones) return { instant: wall(d), skipped: false };
      const r = startOfDay(wall(d), zone);
      return { instant: r.instant, skipped: r.skipped };
    },
  };
  return self;
}

/** Provider tree: nested providers inherit or override adapter and options; pickers stay isolated. */
export class AdapterProvider {
  constructor(
    readonly adapter: DateAdapter | undefined,
    readonly parent?: AdapterProvider,
    readonly options: AdapterOptions = {},
    readonly inheritOptions = true,
  ) {}
  rawAdapter(): DateAdapter {
    return (
      this.adapter ?? this.parent?.rawAdapter() ?? createDateAdapter('native')
    );
  }
  resolve(instanceAdapter?: DateAdapter): DateAdapter {
    if (instanceAdapter) return instanceAdapter;
    const base = this.rawAdapter();
    const merged = this.effectiveOptions();
    return Object.keys(merged).length
      ? createDateAdapter(base.id, {
          locale: base.locale,
          zone: base.zone,
          calendar: base.calendar,
          ...merged,
        })
      : base;
  }
  effectiveOptions(): AdapterOptions {
    return {
      ...(this.inheritOptions && this.parent
        ? this.parent.effectiveOptions()
        : {}),
      ...this.options,
    };
  }
  child(
    adapter?: DateAdapter,
    options: AdapterOptions = {},
    inheritOptions = true,
  ): AdapterProvider {
    return new AdapterProvider(adapter, this, options, inheritOptions);
  }
}

export type AdapterSource =
  | DateAdapter
  | Promise<DateAdapter>
  | (() => DateAdapter | Promise<DateAdapter>);
/** Lazy adapter: reports loading until the promise or factory resolves; errors go to onError. */
export async function loadAdapter(
  source: AdapterSource,
  hooks: {
    onLoad?: (a: DateAdapter) => void;
    onError?: (e: unknown) => void;
    onState?: (s: 'loading' | 'ready' | 'error') => void;
  } = {},
): Promise<DateAdapter | null> {
  hooks.onState?.('loading');
  try {
    const adapter = await (typeof source === 'function' ? source() : source);
    hooks.onState?.('ready');
    hooks.onLoad?.(adapter);
    return adapter;
  } catch (e) {
    hooks.onState?.('error');
    hooks.onError?.(e);
    return null;
  }
}

/** Runtime switch: the current value travels through the ISO interchange format. */
export function convertDateValue(
  value: string | null,
  from: DateAdapter,
  to: DateAdapter,
): string | null {
  if (value === null) return null;
  const parsed = from.parse(value, 'YYYY-MM-DD');
  return parsed === null
    ? null
    : to.parse(to.format(parsed, 'YYYY-MM-DD'), 'YYYY-MM-DD');
}

export interface AdapterCall {
  method: string;
  args: unknown[];
  result: unknown;
  ms: number;
}
/** Local-only tracer: wraps every function member, records calls to a local callback, transmits nothing. */
export function traceAdapter(
  adapter: DateAdapter,
  onCall: (c: AdapterCall) => void,
  now: () => number = () => Date.now(),
): DateAdapter {
  const out: Record<string, unknown> = { ...adapter };
  for (const [key, value] of Object.entries(adapter)) {
    if (typeof value !== 'function') continue;
    out[key] = (...args: unknown[]) => {
      const t = now();
      const result = (value as (...a: unknown[]) => unknown)(...args);
      onCall({ method: key, args, result, ms: now() - t });
      return result;
    };
  }
  return out as unknown as DateAdapter;
}

export interface ConformanceScenario {
  name: string;
  run: (a: DateAdapter) => string;
}
export const adapterScenarios: ConformanceScenario[] = [
  {
    name: 'month grid length',
    run: (a) => String(a.getDaysInMonth('2024-02-10')),
  },
  { name: 'end of month', run: (a) => a.endOfMonth('2024-02-10') },
  { name: 'add days across year', run: (a) => a.addDays('2024-12-30', 3) },
  {
    name: 'strict parse',
    run: (a) => String(a.parse('2024-02-30', 'YYYY-MM-DD')),
  },
  {
    name: 'round trip',
    run: (a) =>
      String(a.parse(a.format('2024-03-15', 'DD/MM/YYYY'), 'DD/MM/YYYY')),
  },
  {
    name: 'inclusive boundary',
    run: (a) => String(a.isSameDay('2024-03-15', a.addDays('2024-03-14', 1))),
  },
  {
    name: 'span across DST',
    run: (a) => String(a.diffInCalendarDays('2024-03-11', '2024-03-08')),
  },
  { name: 'iso week', run: (a) => String(a.getWeek('2024-12-30')) },
];
const EXPECTED = [
  '29',
  '2024-02-29',
  '2025-01-02',
  'null',
  '2024-03-15',
  'true',
  '3',
  '1',
];

/** Test kit: runs the conformance scenarios against any adapter and returns a report. */
export function runAdapterConformance(adapter: DateAdapter) {
  return conformanceReport(
    '1.0.0',
    adapterScenarios.map((s, i) => ({
      feature: s.name,
      expected: EXPECTED[i]!,
      observed: s.run(adapter),
    })),
  );
}
/** Same scenarios on all adapters at once: outputs must match. */
export function compareAdapters(adapters: DateAdapter[]) {
  const rows = adapterScenarios.map((s) => {
    const outputs = Object.fromEntries(adapters.map((a) => [a.id, s.run(a)]));
    return {
      scenario: s.name,
      outputs,
      match: new Set(Object.values(outputs)).size === 1,
    };
  });
  return { rows, consistent: rows.every((r) => r.match) };
}

export function benchmarkAdapter(
  adapter: DateAdapter,
  iterations = 200,
  now: () => number = () => performance.now(),
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of adapterScenarios) {
    const t = now();
    for (let i = 0; i < iterations; i++) s.run(adapter);
    out[s.name] = now() - t;
  }
  return out;
}

/** Tree-shaking check on a package.json: side-effect free, one entry per adapter in the exports map. */
export function checkTreeShakable(
  pkg: { sideEffects?: unknown; exports?: Record<string, unknown> },
  ids: string[],
) {
  const missing = ids.filter(
    (id) => !pkg.exports || !(`./${id}` in pkg.exports),
  );
  return {
    sideEffectFree: pkg.sideEffects === false,
    missing,
    ok: pkg.sideEffects === false && missing.length === 0,
  };
}

/** Span rules for range pickers: counts days and enforces min/max length. */
export function validateSpan(
  adapter: DateAdapter,
  start: string,
  end: string,
  minSpan?: number,
  maxSpan?: number,
): { days: number; valid: boolean; reason?: 'too-short' | 'too-long' } {
  const days = adapter.diffInCalendarDays(end, start) + 1;
  if (minSpan !== undefined && days < minSpan)
    return { days, valid: false, reason: 'too-short' };
  if (maxSpan !== undefined && days > maxSpan)
    return { days, valid: false, reason: 'too-long' };
  return { days, valid: true };
}

/** Disabled/min/max comparison at day granularity, inclusive boundaries. */
export function isDayDisabled(
  adapter: DateAdapter,
  day: string,
  min?: string,
  max?: string,
  shouldDisable?: (d: string) => boolean,
): boolean {
  return (
    (!!min && adapter.isBefore(day, min)) ||
    (!!max && adapter.isAfter(day, max)) ||
    !!shouldDisable?.(day)
  );
}
