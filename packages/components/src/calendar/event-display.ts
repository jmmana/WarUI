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
