/**
 * WarCalendar event data model (CALE-A09, issue #249). DOM-free.
 *
 * `normalizeEvent` turns any accepted input into an `EventApi`; `EventStore`
 * owns the sources (static arrays, functions, JSON feeds, ICS text, custom
 * adapters), the per-range cache, loading state and programmatic CRUD.
 */

import { calendarExpandRRule, calendarParseRRule } from './rrule.js';

const MS_DAY = 86_400_000;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const FLOATING = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/;
const OFFSET = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/i;

export type EventDateInput = string | number | Date;

export interface RecurrenceRule {
  freq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** Repeat every n-th period (default 1). */
  interval?: number;
  /** Total occurrences including the first. */
  count?: number;
  /** Last allowed start (inclusive). */
  until?: EventDateInput;
  /** Weekly only: weekdays (0 = Sunday). Defaults to the start weekday. */
  byDay?: number[];
  /** Start instants to skip. */
  exdates?: EventDateInput[];
}

export interface EventInput {
  id?: string | number;
  title?: string;
  start?: EventDateInput;
  end?: EventDateInput | null;
  allDay?: boolean;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  classNames?: string | string[];
  resourceIds?: (string | number)[];
  extendedProps?: Record<string, unknown>;
  recurrence?: RecurrenceRule;
  /** Unknown fields are collected into `extendedProps`. */
  [field: string]: unknown;
}

export interface EventApi {
  readonly id: string;
  readonly title: string;
  readonly start: Date;
  /** `null` when the input had no end and `forceEventDuration` is off. */
  readonly end: Date | null;
  /** The end used for layout: the real end or start plus the default duration. */
  readonly renderEnd: Date;
  readonly startStr: string;
  readonly endStr: string;
  readonly allDay: boolean;
  readonly color: string | undefined;
  readonly backgroundColor: string | undefined;
  readonly borderColor: string | undefined;
  readonly textColor: string | undefined;
  readonly classNames: readonly string[];
  readonly resourceIds: readonly string[];
  readonly extendedProps: Readonly<Record<string, unknown>>;
  readonly sourceId: string;
  /** Set on occurrences generated from a recurrence rule. */
  readonly recurrence: RecurrenceRule | undefined;
  readonly isOccurrence: boolean;
}

export interface EventRange {
  start: Date;
  end: Date;
}

export interface EventSourceStyle {
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  classNames?: string | string[];
}

export type EventFetcher = (
  range: EventRange,
  context: { signal: AbortSignal },
) => EventInput[] | Promise<EventInput[]>;

export interface EventSourceInput extends EventSourceStyle {
  id?: string;
  /** Static events, or a function receiving the visible range. */
  events?: EventInput[] | EventFetcher;
  /** JSON feed; `start` and `end` query parameters are appended. */
  url?: string;
  /** iCalendar text. */
  ics?: string;
  /** Name of an adapter registered with `registerSourceAdapter`. */
  adapter?: string;
  adapterOptions?: unknown;
  /** Defaults merged under each event of this source. */
  defaults?: Partial<EventInput>;
  visible?: boolean;
  /** Attempts after the first failure (default 0). */
  retries?: number;
  startParam?: string;
  endParam?: string;
  /** Re-fetch every n milliseconds while the source is visible. */
  pollInterval?: number;
}

export interface NormalizeSettings {
  defaultAllDay: boolean | null;
  /** Milliseconds. */
  defaultTimedEventDuration: number;
  /** Days. */
  defaultAllDayEventDuration: number;
  forceEventDuration: boolean;
  timeZone: 'local' | 'UTC';
  eventDataTransform: ((raw: EventInput) => EventInput | null | undefined) | null;
  dateParser: ((value: string) => Date | number | null | undefined) | null;
}

export const DEFAULT_NORMALIZE: NormalizeSettings = {
  defaultAllDay: null,
  defaultTimedEventDuration: 3_600_000,
  defaultAllDayEventDuration: 1,
  forceEventDuration: false,
  timeZone: 'local',
  eventDataTransform: null,
  dateParser: null,
};

export interface Diagnostic {
  index: number;
  reason: string;
}

const KNOWN = new Set([
  'id',
  'title',
  'start',
  'end',
  'allDay',
  'color',
  'backgroundColor',
  'borderColor',
  'textColor',
  'classNames',
  'resourceIds',
  'extendedProps',
  'recurrence',
]);

/** Parses a duration: milliseconds, `'HH:MM'`, `'HH:MM:SS'` or `{ days }` style numbers. */
export function parseDuration(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const match = /^(-?)(\d+):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const ms = (Number(match[2]) * 3600 + Number(match[3]) * 60 + Number(match[4] ?? 0)) * 1000;
  return match[1] ? -ms : ms;
}

function pad(value: number, size = 2): string {
  return String(value).padStart(size, '0');
}

function fromParts(
  zone: 'local' | 'UTC',
  y: number,
  m: number,
  d: number,
  h = 0,
  min = 0,
  s = 0,
  ms = 0,
): Date {
  if (zone === 'UTC') return new Date(Date.UTC(y, m, d, h, min, s, ms));
  return new Date(y, m, d, h, min, s, ms);
}

interface Parsed {
  date: Date;
  /** The input carried no time part. */
  dateOnly: boolean;
}

export function parseDateInput(
  value: unknown,
  settings: Pick<NormalizeSettings, 'timeZone' | 'dateParser'>,
): Parsed | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : { date: new Date(value), dateOnly: false };
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { date: new Date(value), dateOnly: false } : null;
  }
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (DATE_ONLY.test(text)) {
    const [y, m, d] = text.split('-').map(Number) as [number, number, number];
    const date = fromParts(settings.timeZone, y, m - 1, d);
    return Number.isNaN(date.getTime()) ? null : { date, dateOnly: true };
  }
  const floating = FLOATING.exec(text);
  if (floating && !OFFSET.test(text.slice(10))) {
    const [, y, m, d, h, min, s, frac] = floating;
    const date = fromParts(
      settings.timeZone,
      Number(y),
      Number(m) - 1,
      Number(d),
      Number(h),
      Number(min),
      Number(s ?? 0),
      Math.round(Number(`0.${frac ?? 0}`) * 1000),
    );
    return Number.isNaN(date.getTime()) ? null : { date, dateOnly: false };
  }
  const time = Date.parse(text);
  if (!Number.isNaN(time) && /^\d{4}-/.test(text)) return { date: new Date(time), dateOnly: false };
  if (settings.dateParser) {
    const custom = settings.dateParser(text);
    if (custom instanceof Date && !Number.isNaN(custom.getTime())) {
      return { date: custom, dateOnly: false };
    }
    if (typeof custom === 'number' && Number.isFinite(custom)) {
      return { date: new Date(custom), dateOnly: false };
    }
  }
  return null;
}

/** ISO string; named zone offsets are written as `Z` for UTC, else the local offset. */
export function formatIso(date: Date, allDay: boolean, zone: 'local' | 'UTC'): string {
  if (zone === 'UTC') {
    const day = `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
    return allDay ? day : `${day}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}Z`;
  }
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  if (allDay) return day;
  const offset = -date.getTimezoneOffset();
  const sign = offset < 0 ? '-' : '+';
  const abs = Math.abs(offset);
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function startOfDay(date: Date, zone: 'local' | 'UTC'): Date {
  return zone === 'UTC'
    ? new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
    : new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number, zone: 'local' | 'UTC'): Date {
  const copy = new Date(date);
  if (zone === 'UTC') copy.setUTCDate(copy.getUTCDate() + days);
  else copy.setDate(copy.getDate() + days);
  return copy;
}

function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean);
  return [];
}

let anonymous = 0;

export interface NormalizeResult {
  event: EventApi | null;
  reason?: string;
}

export function normalizeEvent(
  raw: EventInput,
  settings: NormalizeSettings,
  sourceId: string,
  style: EventSourceStyle = {},
  defaults: Partial<EventInput> = {},
): NormalizeResult {
  let input: EventInput = { ...defaults, ...raw };
  if (settings.eventDataTransform) {
    const mapped = settings.eventDataTransform(input);
    if (!mapped) return { event: null, reason: 'eventDataTransform returned no event' };
    input = mapped;
  }
  if (input.start === undefined || input.start === null || input.start === '') {
    return { event: null, reason: 'missing start' };
  }
  const start = parseDateInput(input.start, settings);
  if (!start) return { event: null, reason: `invalid start "${String(input.start)}"` };
  let end: Parsed | null = null;
  if (input.end !== undefined && input.end !== null && input.end !== '') {
    end = parseDateInput(input.end, settings);
    if (!end) return { event: null, reason: `invalid end "${String(input.end)}"` };
  }

  let allDay: boolean;
  if (typeof input.allDay === 'boolean') allDay = input.allDay;
  else if (typeof input.start === 'string') {
    // Inference: a date-only start is all-day; a mixed pair follows the start.
    allDay = start.dateOnly;
  } else allDay = settings.defaultAllDay ?? false;

  let from = start.date;
  let to: Date | null = end ? end.date : null;
  if (allDay) {
    from = startOfDay(from, settings.timeZone);
    if (to) {
      const truncated = startOfDay(to, settings.timeZone);
      // A date-time end that is not at midnight covers that day too (exclusive end).
      to = end?.dateOnly || truncated.getTime() === to.getTime() ? truncated : addDays(truncated, 1, settings.timeZone);
    }
  }
  if (to && to.getTime() < from.getTime()) [from, to] = [to, from];

  let fallbackEnd: Date;
  if (to) fallbackEnd = to;
  else if (allDay) fallbackEnd = addDays(from, Math.max(settings.defaultAllDayEventDuration, 1), settings.timeZone);
  else fallbackEnd = new Date(from.getTime() + Math.max(settings.defaultTimedEventDuration, 0));
  const materialized = to ?? (settings.forceEventDuration ? fallbackEnd : null);

  const extended: Record<string, unknown> = { ...(input.extendedProps ?? {}) };
  for (const [key, value] of Object.entries(input)) {
    if (!KNOWN.has(key)) extended[key] = value;
  }
  const own = input.classNames;
  const classNames = [...toList(style.classNames), ...toList(own)];
  const id = input.id === undefined || input.id === null || input.id === '' ? `evt-${(anonymous += 1)}` : String(input.id);
  const event: EventApi = {
    id,
    title: typeof input.title === 'string' ? input.title : input.title == null ? '' : String(input.title),
    start: from,
    end: materialized,
    renderEnd: fallbackEnd,
    startStr: formatIso(from, allDay, settings.timeZone),
    endStr: materialized ? formatIso(materialized, allDay, settings.timeZone) : '',
    allDay,
    color: input.color ?? style.color,
    backgroundColor: input.backgroundColor ?? (input.color ? undefined : style.backgroundColor),
    borderColor: input.borderColor ?? (input.color ? undefined : style.borderColor),
    textColor: input.textColor ?? style.textColor,
    classNames,
    resourceIds: Array.isArray(input.resourceIds) ? input.resourceIds.map(String) : [],
    extendedProps: extended,
    sourceId,
    recurrence: input.recurrence,
    isOccurrence: false,
  };
  return { event };
}

/** Normalizes a list; invalid items are dropped and reported. Duplicate ids keep the last item. */
export function normalizeEvents(
  list: readonly EventInput[],
  settings: NormalizeSettings,
  sourceId: string,
  style?: EventSourceStyle,
  defaults?: Partial<EventInput>,
): { events: EventApi[]; diagnostics: Diagnostic[] } {
  const byId = new Map<string, EventApi>();
  const diagnostics: Diagnostic[] = [];
  list.forEach((raw, index) => {
    if (typeof raw !== 'object' || raw === null) {
      diagnostics.push({ index, reason: 'not an object' });
      return;
    }
    const { event, reason } = normalizeEvent(raw, settings, sourceId, style, defaults);
    if (!event) diagnostics.push({ index, reason: reason ?? 'invalid' });
    else byId.set(event.id, event);
  });
  return { events: [...byId.values()], diagnostics };
}

// ---------------------------------------------------------------------------
// Recurrence

/** Expands a recurring event into the occurrences that start before `range.end`. */
/** Expands an event whose `rrule` field holds an RFC 5545 RRULE (wall clock of the zone). */
function expandRRuleText(event: EventApi, text: string, range: EventRange, zone: 'local' | 'UTC'): EventApi[] {
  const parsed = calendarParseRRule(text);
  if (!parsed.rule) return [event];
  const duration = event.renderEnd.getTime() - event.start.getTime();
  const shift = (d: Date): Date => (zone === 'UTC' ? new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()) : d);
  const unshift = (d: Date): Date => (zone === 'UTC' ? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds())) : d);
  const ex = event.extendedProps['exdates'];
  const exdates = Array.isArray(ex) ? ex.map((v) => parseDateInput(v as EventDateInput, { timeZone: zone, dateParser: null })?.date).filter((d): d is Date => d !== undefined).map(shift) : [];
  const starts = calendarExpandRRule(parsed.rule, shift(event.start), { from: shift(new Date(range.start.getTime() - duration)), to: shift(range.end), limit: 5000, exdates });
  return starts.map((wall) => {
    const start = unshift(wall);
    const end = new Date(start.getTime() + duration);
    return {
      ...event,
      id: `${event.id}@${start.getTime()}`,
      start,
      end: event.end ? end : null,
      renderEnd: end,
      startStr: formatIso(start, event.allDay, zone),
      endStr: event.end ? formatIso(end, event.allDay, zone) : '',
      isOccurrence: true,
    };
  });
}

export function expandRecurrence(
  event: EventApi,
  range: EventRange,
  zone: 'local' | 'UTC' = 'local',
): EventApi[] {
  const rule = event.recurrence;
  const text = event.extendedProps['rrule'];
  if (!rule && typeof text === 'string') return expandRRuleText(event, text, range, zone);
  if (!rule) return [event];
  const interval = Math.max(1, Math.floor(rule.interval ?? 1));
  const until = rule.until === undefined ? null : parseDateInput(rule.until, { timeZone: zone, dateParser: null })?.date ?? null;
  const skipped = new Set(
    (rule.exdates ?? []).map((v) => parseDateInput(v, { timeZone: zone, dateParser: null })?.date.getTime()),
  );
  const duration = event.renderEnd.getTime() - event.start.getTime();
  const out: EventApi[] = [];
  let produced = 0;
  const limit = rule.count ?? Infinity;
  const get = (d: Date, part: 'y' | 'm' | 'd' | 'w'): number =>
    zone === 'UTC'
      ? { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }[part]
      : { y: d.getFullYear(), m: d.getMonth(), d: d.getDate(), w: d.getDay() }[part];
  const withDate = (y: number, m: number, d: number): Date => {
    const base = event.start;
    return zone === 'UTC'
      ? new Date(Date.UTC(y, m, d, base.getUTCHours(), base.getUTCMinutes(), base.getUTCSeconds(), base.getUTCMilliseconds()))
      : new Date(y, m, d, base.getHours(), base.getMinutes(), base.getSeconds(), base.getMilliseconds());
  };
  const y0 = get(event.start, 'y');
  const m0 = get(event.start, 'm');
  const d0 = get(event.start, 'd');
  const w0 = get(event.start, 'w');
  const days = rule.freq === 'weekly' && rule.byDay?.length ? [...rule.byDay].sort((a, b) => a - b) : [w0];

  const emit = (start: Date): boolean => {
    if (until && start.getTime() > until.getTime()) return false;
    if (produced >= limit) return false;
    if (start.getTime() >= range.end.getTime()) return false;
    produced += 1;
    if (skipped.has(start.getTime())) return true;
    const end = new Date(start.getTime() + duration);
    if (end.getTime() > range.start.getTime() || start.getTime() >= range.start.getTime()) {
      out.push({
        ...event,
        id: `${event.id}@${event.allDay ? event.startStr.slice(0, 0) : ''}${start.getTime()}`,
        start,
        end: event.end ? end : null,
        renderEnd: end,
        startStr: formatIso(start, event.allDay, zone),
        endStr: event.end ? formatIso(end, event.allDay, zone) : '',
        isOccurrence: true,
      });
    }
    return true;
  };

  for (let n = 0; n < 5000; n += 1) {
    if (rule.freq === 'daily') {
      if (!emit(withDate(y0, m0, d0 + n * interval))) break;
    } else if (rule.freq === 'weekly') {
      const weekStart = d0 - w0 + n * interval * 7;
      let more = true;
      for (const day of days) {
        const start = withDate(y0, m0, weekStart + day);
        if (start.getTime() < event.start.getTime()) continue;
        if (!emit(start)) {
          more = false;
          break;
        }
      }
      if (!more) break;
    } else if (rule.freq === 'monthly') {
      const target = m0 + n * interval;
      const start = withDate(y0, target, d0);
      // Months without that day are skipped (31st on a 30-day month).
      if (get(start, 'd') !== d0) {
        if (start.getTime() >= range.end.getTime() || (until && start.getTime() > until.getTime())) break;
        continue;
      }
      if (!emit(start)) break;
    } else {
      const start = withDate(y0 + n * interval, m0, d0);
      if (get(start, 'd') !== d0) continue;
      if (!emit(start)) break;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// iCalendar

function unfold(text: string): string[] {
  return text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
}

function icsValue(text: string): string {
  return text.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
}

function icsDate(value: string, params: string): string {
  const compact = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(value);
  if (!compact) return value;
  const [, y, m, d, h, min, s, z] = compact;
  if (h === undefined || /VALUE=DATE(?!-)/i.test(params)) return `${y}-${m}-${d}`;
  return `${y}-${m}-${d}T${h}:${min}:${s ?? '00'}${z ?? ''}`;
}

/** Parses the VEVENT blocks of an iCalendar text (SUMMARY, DTSTART, DTEND, UID, RRULE, EXDATE). */
export function parseIcs(text: string): EventInput[] {
  const out: EventInput[] = [];
  let current: EventInput | null = null;
  for (const line of unfold(text)) {
    if (line === 'BEGIN:VEVENT') {
      current = {};
      continue;
    }
    if (line === 'END:VEVENT') {
      if (current) out.push(current);
      current = null;
      continue;
    }
    if (!current) continue;
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    const [name = '', ...rest] = line.slice(0, colon).split(';');
    const params = rest.join(';');
    const value = line.slice(colon + 1);
    switch (name.toUpperCase()) {
      case 'UID':
        current.id = value;
        break;
      case 'SUMMARY':
        current.title = icsValue(value);
        break;
      case 'DESCRIPTION':
      case 'LOCATION':
        current[name.toLowerCase()] = icsValue(value);
        break;
      case 'DTSTART': {
        current.start = icsDate(value, params);
        if (/VALUE=DATE(?!-)/i.test(params)) current.allDay = true;
        break;
      }
      case 'DTEND':
        current.end = icsDate(value, params);
        break;
      case 'RRULE': {
        const parts = Object.fromEntries(value.split(';').map((p) => p.split('=') as [string, string]));
        const freq = (parts.FREQ ?? '').toLowerCase();
        if (freq === 'daily' || freq === 'weekly' || freq === 'monthly' || freq === 'yearly') {
          const rule: RecurrenceRule = { freq };
          if (parts.INTERVAL) rule.interval = Number(parts.INTERVAL);
          if (parts.COUNT) rule.count = Number(parts.COUNT);
          if (parts.UNTIL) rule.until = icsDate(parts.UNTIL, '');
          if (parts.BYDAY) {
            const names = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
            rule.byDay = parts.BYDAY.split(',').map((d) => names.indexOf(d.slice(-2))).filter((i) => i >= 0);
          }
          current.recurrence = rule;
        }
        break;
      }
      case 'EXDATE': {
        const rule = current.recurrence ?? ({ freq: 'daily' });
        rule.exdates = [...(rule.exdates ?? []), ...value.split(',').map((v) => icsDate(v, params))];
        current.recurrence = current.recurrence ?? rule;
        break;
      }
      default:
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Adapters

export type SourceAdapter = (
  options: unknown,
  range: EventRange,
  context: { signal: AbortSignal },
) => EventInput[] | Promise<EventInput[]>;

const adapters = new Map<string, SourceAdapter>();

/** Registers a named adapter usable as `{ adapter: name }` in an event source. */
export function registerSourceAdapter(name: string, adapter: SourceAdapter): void {
  adapters.set(name, adapter);
}

export function unregisterSourceAdapter(name: string): void {
  adapters.delete(name);
}

// ---------------------------------------------------------------------------
// Store

interface SourceState {
  id: string;
  input: EventSourceInput;
  visible: boolean;
  /** Static content (array, ICS, inline). */
  fixed: EventApi[] | null;
  /** Fetched content by range key. */
  cache: Map<string, EventApi[]>;
  loading: number;
  error: unknown;
  controller: AbortController | null;
  timer: ReturnType<typeof setInterval> | null;
}

export interface StoreHooks {
  settings(): NormalizeSettings;
  warn(message: string): void;
  /** The events set changed (data, visibility, sources). */
  changed(): void;
  loading(active: boolean): void;
  failure(info: { sourceId: string; error: unknown; attempt: number; willRetry: boolean }): void;
  fetched(info: { sourceId: string; range: EventRange; count: number; cached: boolean }): void;
}

export const INLINE_SOURCE = 'inline';

const rangeKey = (r: EventRange): string => `${r.start.getTime()}-${r.end.getTime()}`;

export class EventStore {
  private readonly sources = new Map<string, SourceState>();
  private range: EventRange | null = null;
  private dedupe = false;
  private cacheEnabled = true;
  private counter = 0;
  private generation = 0;

  constructor(private readonly hooks: StoreHooks) {}

  configure(options: { dedupe?: boolean; cache?: boolean }): void {
    if (options.dedupe !== undefined) this.dedupe = options.dedupe;
    if (options.cache !== undefined) this.cacheEnabled = options.cache;
  }

  /** Replaces the inline set (the `events` option). */
  setEvents(list: readonly EventInput[]): Diagnostic[] {
    const state = this.ensureInline();
    const { events, diagnostics } = normalizeEvents(list, this.hooks.settings(), INLINE_SOURCE);
    state.fixed = events;
    for (const d of diagnostics) {
      this.hooks.warn(`WarCalendar: event ${d.index} dropped (${d.reason}).`);
    }
    this.hooks.changed();
    return diagnostics;
  }

  private ensureInline(): SourceState {
    let state = this.sources.get(INLINE_SOURCE);
    if (!state) {
      state = this.make({ id: INLINE_SOURCE, events: [] });
      state.fixed = [];
      this.sources.set(INLINE_SOURCE, state);
    }
    return state;
  }

  private make(input: EventSourceInput): SourceState {
    return {
      id: input.id ?? `source-${(this.counter += 1)}`,
      input,
      visible: input.visible !== false,
      fixed: null,
      cache: new Map(),
      loading: 0,
      error: null,
      controller: null,
      timer: null,
    };
  }

  /** Adds a source; replaces one with the same id. Returns its id. */
  addSource(input: EventSourceInput): string {
    const state = this.make(input);
    this.removeSource(state.id, false);
    this.sources.set(state.id, state);
    this.prepare(state);
    if (state.fixed === null) void this.load(state, false);
    this.schedulePoll(state);
    this.hooks.changed();
    return state.id;
  }

  setSources(list: readonly EventSourceInput[]): void {
    for (const id of [...this.sources.keys()]) if (id !== INLINE_SOURCE) this.removeSource(id, false);
    for (const input of list) this.addSource(input);
    this.hooks.changed();
  }

  removeSource(id: string, notify = true): boolean {
    const state = this.sources.get(id);
    if (!state || id === INLINE_SOURCE) return false;
    state.controller?.abort();
    if (state.timer) clearInterval(state.timer);
    this.sources.delete(id);
    if (notify) this.hooks.changed();
    return true;
  }

  getSourceIds(): string[] {
    return [...this.sources.keys()].filter((id) => id !== INLINE_SOURCE);
  }

  setSourceVisible(id: string, visible: boolean): void {
    const state = this.sources.get(id);
    if (!state || state.visible === visible) return;
    state.visible = visible;
    this.hooks.changed();
  }

  isSourceVisible(id: string): boolean {
    return this.sources.get(id)?.visible ?? false;
  }

  private prepare(state: SourceState): void {
    const { input } = state;
    const settings = this.hooks.settings();
    const make = (list: EventInput[]): EventApi[] => {
      const result = normalizeEvents(list, settings, state.id, input, input.defaults);
      for (const d of result.diagnostics) {
        this.hooks.warn(`WarCalendar: event ${d.index} of source "${state.id}" dropped (${d.reason}).`);
      }
      return result.events;
    };
    if (Array.isArray(input.events)) state.fixed = make(input.events);
    else if (typeof input.ics === 'string') state.fixed = make(parseIcs(input.ics));
  }

  /** Called when the normalization settings change: static sources are rebuilt. */
  renormalize(inlineInput: readonly EventInput[]): void {
    this.setEvents(inlineInput);
    for (const state of this.sources.values()) {
      if (state.id === INLINE_SOURCE) continue;
      state.cache.clear();
      this.prepare(state);
    }
  }

  /** Sets the visible range and loads the dynamic sources that lack it. */
  setRange(range: EventRange): void {
    const same = this.range && rangeKey(this.range) === rangeKey(range);
    this.range = range;
    if (same) return;
    for (const state of this.sources.values()) {
      if (state.fixed === null) void this.load(state, false);
    }
  }

  /** Discards cached results and loads again. */
  refetch(sourceId?: string): void {
    for (const state of this.sources.values()) {
      if (sourceId && state.id !== sourceId) continue;
      if (state.fixed !== null) continue;
      state.cache.clear();
      void this.load(state, true);
    }
  }

  isLoading(): boolean {
    return [...this.sources.values()].some((s) => s.loading > 0);
  }

  private schedulePoll(state: SourceState): void {
    const every = state.input.pollInterval;
    if (!every || every <= 0 || state.fixed !== null) return;
    state.timer = setInterval(() => {
      if (state.visible) {
        state.cache.delete(this.range ? rangeKey(this.range) : '');
        void this.load(state, true);
      }
    }, every);
  }

  private async fetchRaw(state: SourceState, range: EventRange, signal: AbortSignal): Promise<EventInput[]> {
    const { input } = state;
    if (typeof input.events === 'function') return await input.events(range, { signal });
    if (input.adapter) {
      const adapter = adapters.get(input.adapter);
      if (!adapter) throw new Error(`no adapter registered as "${input.adapter}"`);
      return await adapter(input.adapterOptions, range, { signal });
    }
    if (input.url) {
      const url = new URL(input.url, globalThis.location?.href ?? 'http://localhost/');
      url.searchParams.set(input.startParam ?? 'start', range.start.toISOString());
      url.searchParams.set(input.endParam ?? 'end', range.end.toISOString());
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const type = response.headers.get('content-type') ?? '';
      const body = await response.text();
      if (/calendar/i.test(type) || body.startsWith('BEGIN:VCALENDAR')) return parseIcs(body);
      const json = JSON.parse(body) as unknown;
      if (!Array.isArray(json)) throw new Error('the feed did not return an array');
      return json as EventInput[];
    }
    return [];
  }

  private async load(state: SourceState, force: boolean): Promise<void> {
    const range = this.range;
    if (!range) return;
    const key = rangeKey(range);
    if (!force && this.cacheEnabled && state.cache.has(key)) {
      this.hooks.fetched({ sourceId: state.id, range, count: state.cache.get(key)?.length ?? 0, cached: true });
      return;
    }
    state.controller?.abort();
    const controller = new AbortController();
    state.controller = controller;
    const generation = (this.generation += 1);
    const wasLoading = this.isLoading();
    state.loading += 1;
    if (!wasLoading) this.hooks.loading(true);
    const retries = Math.max(0, state.input.retries ?? 0);
    try {
      for (let attempt = 1; attempt <= retries + 1; attempt += 1) {
        try {
          const raw = await this.fetchRaw(state, range, controller.signal);
          if (controller.signal.aborted) return;
          const { events, diagnostics } = normalizeEvents(raw, this.hooks.settings(), state.id, state.input, state.input.defaults);
          for (const d of diagnostics) {
            this.hooks.warn(`WarCalendar: event ${d.index} of source "${state.id}" dropped (${d.reason}).`);
          }
          state.cache.set(key, events);
          state.error = null;
          this.hooks.fetched({ sourceId: state.id, range, count: events.length, cached: false });
          this.hooks.changed();
          return;
        } catch (error) {
          if (controller.signal.aborted) return;
          const willRetry = attempt <= retries;
          state.error = error;
          this.hooks.failure({ sourceId: state.id, error, attempt, willRetry });
          if (!willRetry) {
            this.hooks.changed();
            return;
          }
        }
      }
    } finally {
      state.loading -= 1;
      if (state.controller === controller) state.controller = null;
      void generation;
      if (!this.isLoading()) this.hooks.loading(false);
    }
  }

  /** Normalized events overlapping `range` (default: the visible range), recurrences expanded. */
  getEvents(range: EventRange | null = this.range): EventApi[] {
    const zone = this.hooks.settings().timeZone;
    const all: EventApi[] = [];
    for (const state of this.sources.values()) {
      if (!state.visible) continue;
      let list: EventApi[] = [];
      if (state.fixed) list = state.fixed;
      else if (this.range) list = state.cache.get(rangeKey(this.range)) ?? [];
      for (const event of list) {
        if ((event.recurrence || typeof event.extendedProps['rrule'] === 'string') && range) all.push(...expandRecurrence(event, range, zone));
        else all.push(event);
      }
    }
    const inRange = range
      ? all.filter(
          (e) =>
            e.start.getTime() < range.end.getTime() &&
            (e.renderEnd.getTime() > range.start.getTime() || e.start.getTime() >= range.start.getTime()),
        )
      : all;
    if (!this.dedupe) return inRange;
    const seen = new Set<string>();
    return inRange.filter((e) => {
      const key = `${e.id.split('@')[0]}|${e.start.getTime()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  getEventById(id: string): EventApi | null {
    for (const state of this.sources.values()) {
      const found = state.fixed?.find((e) => e.id === id);
      if (found) return found;
    }
    return null;
  }

  /** Adds an event to the inline source; throws nothing, returns `null` when invalid. */
  addEvent(input: EventInput): EventApi | null {
    const state = this.ensureInline();
    const { event, reason } = normalizeEvent(input, this.hooks.settings(), INLINE_SOURCE);
    if (!event) {
      this.hooks.warn(`WarCalendar: addEvent ignored (${reason ?? 'invalid'}).`);
      return null;
    }
    state.fixed = [...(state.fixed ?? []).filter((e) => e.id !== event.id), event];
    this.hooks.changed();
    return event;
  }

  /** Merges a patch into an existing inline event. */
  updateEvent(id: string, patch: Partial<EventInput>): EventApi | null {
    const state = this.ensureInline();
    const current = state.fixed?.find((e) => e.id === id);
    if (!current) return null;
    const merged: EventInput = {
      id: current.id,
      title: current.title,
      start: current.start,
      end: current.end,
      allDay: current.allDay,
      color: current.color,
      backgroundColor: current.backgroundColor,
      borderColor: current.borderColor,
      textColor: current.textColor,
      classNames: [...current.classNames],
      resourceIds: [...current.resourceIds],
      extendedProps: { ...current.extendedProps },
      recurrence: current.recurrence,
      ...patch,
    };
    const { event } = normalizeEvent(merged, this.hooks.settings(), INLINE_SOURCE);
    if (!event) return null;
    state.fixed = (state.fixed ?? []).map((e) => (e.id === id ? event : e));
    this.hooks.changed();
    return event;
  }

  removeEvent(id: string): boolean {
    const state = this.ensureInline();
    const before = state.fixed?.length ?? 0;
    state.fixed = (state.fixed ?? []).filter((e) => e.id !== id);
    const removed = state.fixed.length < before;
    if (removed) this.hooks.changed();
    return removed;
  }

  clear(): void {
    this.ensureInline().fixed = [];
    this.hooks.changed();
  }

  dispose(): void {
    for (const state of this.sources.values()) {
      state.controller?.abort();
      if (state.timer) clearInterval(state.timer);
    }
    this.sources.clear();
  }
}

/** Whole local days between two dates, ignoring the time of day. */
export function dayDiff(a: Date, b: Date): number {
  const x = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const y = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((y - x) / MS_DAY);
}
