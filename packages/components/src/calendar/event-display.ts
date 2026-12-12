import type { EventApi } from './events.js';

/** Event colour mapping, templates, overnight segments, background events, tokens and batching (CALE-A11). */

export interface CalendarCategoryColor {
  background?: string;
  border?: string;
  text?: string;
}

export type CalendarCategoryColors = Readonly<Record<string, string | CalendarCategoryColor>>;

export interface CalendarCategoryOptions {
  /** Key inside `extendedProps` that holds the category; defaults to `category`. */
  categoryField?: string;
  categoryColors?: CalendarCategoryColors;
  categoryColorResolver?: ((event: EventApi) => string | CalendarCategoryColor | undefined) | null;
  /** Used for events without a mapped category. */
  defaultColor?: string | CalendarCategoryColor;
}

const asColor = (v: string | CalendarCategoryColor | undefined): CalendarCategoryColor | undefined => (v === undefined ? undefined : typeof v === 'string' ? { background: v, border: v } : v);

/** The category key of an event, or `undefined`. */
export function calendarCategoryOf(event: EventApi, field = 'category'): string | undefined {
  const v = event.extendedProps[field];
  return typeof v === 'string' && v !== '' ? v : undefined;
}

/**
 * Colour of an event from its category: the resolver wins, then the map, then the default. An
 * event's own colour props are applied by the caller afterwards.
 */
export function calendarCategoryColor(event: EventApi, options: CalendarCategoryOptions): CalendarCategoryColor | undefined {
  const fromResolver = asColor(options.categoryColorResolver?.(event));
  if (fromResolver) return fromResolver;
  const key = calendarCategoryOf(event, options.categoryField);
  const mapped = key === undefined ? undefined : asColor(options.categoryColors?.[key]);
  return mapped ?? asColor(options.defaultColor);
}

export interface CalendarLegendItem {
  category: string;
  color: CalendarCategoryColor | undefined;
  count: number;
}

/** Legend entries for the categories present in the events, in first-appearance order unless `order` is given. */
export function calendarCategoryLegend(events: readonly EventApi[], options: CalendarCategoryOptions & { order?: readonly string[] }): CalendarLegendItem[] {
  const counts = new Map<string, number>();
  for (const e of events) {
    const c = calendarCategoryOf(e, options.categoryField);
    if (c !== undefined) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  const keys = options.order ? options.order.filter((k) => counts.has(k)) : [...counts.keys()];
  return keys.map((category) => ({ category, count: counts.get(category) ?? 0, color: asColor(options.categoryColors?.[category]) ?? asColor(options.defaultColor) }));
}

export type CalendarEventShape = 'chip' | 'block' | 'bar';

export type CalendarEventTemplate = (context: { event: EventApi; view: string; shape: CalendarEventShape }) => string | Node | null | undefined;

export interface CalendarTemplateSet {
  eventTemplate?: CalendarEventTemplate | null;
  chipTemplate?: CalendarEventTemplate | null;
  blockTemplate?: CalendarEventTemplate | null;
  barTemplate?: CalendarEventTemplate | null;
  views?: Readonly<Record<string, { eventTemplate?: CalendarEventTemplate | null } | undefined>>;
}

/** The template for a view and shape: view-specific, then the shape one, then the general one, else `null`. */
export function calendarResolveTemplate(set: CalendarTemplateSet, view: string, shape: CalendarEventShape): CalendarEventTemplate | null {
  const byShape = shape === 'chip' ? set.chipTemplate : shape === 'block' ? set.blockTemplate : set.barTemplate;
  return set.views?.[view]?.eventTemplate ?? byShape ?? set.eventTemplate ?? null;
}

/** Renders an event through the resolved template; `undefined` when the default content should be used. */
export function calendarRenderTemplate(set: CalendarTemplateSet, view: string, shape: CalendarEventShape, event: EventApi): string | Node | undefined {
  const template = calendarResolveTemplate(set, view, shape);
  const out = template?.({ event, view, shape });
  return out === null ? undefined : out;
}

export interface CalendarOvernightSegment {
  /** Local day of the segment, `YYYY-MM-DD`. */
  date: string;
  /** Clipped to the day: segment start and end. */
  start: Date;
  end: Date;
  continuesBefore: boolean;
  continuesAfter: boolean;
  /** Real start and end of the event, shown as the segment time text. */
  label: { start: Date; end: Date };
}

const dayKey = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Splits a timed event that crosses midnight into one segment per day. An end before `nextDayThreshold`
 * (`HH:MM`, default 00:00) on the following day does not create a segment on that day.
 */
export function calendarSplitOvernight(start: Date, end: Date, nextDayThreshold = '00:00'): CalendarOvernightSegment[] {
  const [h, m] = nextDayThreshold.split(':').map(Number) as [number, number];
  const limit = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
  if (end <= start) return [{ date: dayKey(start), start, end: start, continuesBefore: false, continuesAfter: false, label: { start, end: start } }];
  const out: CalendarOvernightSegment[] = [];
  let cursor = start;
  while (cursor < end) {
    const next = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
    const segEnd = end <= next || end <= limit(next) ? end : next;
    out.push({ date: dayKey(cursor), start: cursor, end: segEnd, continuesBefore: cursor > start, continuesAfter: segEnd < end, label: { start, end } });
    if (segEnd === end) break;
    cursor = next;
  }
  return out;
}
