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

export interface CalendarMorePopoverOptions {
  events: readonly EventApi[];
  header: string;
  /** Renders one entry; the default is the title. */
  render?: (event: EventApi) => string | Node | null | undefined;
  onEventClick?: (event: EventApi) => void;
  onClose: () => void;
}

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** The '+N more' popover: all events of the day in cell order, focus contained, Escape closes. */
export function buildCalendarMorePopover(doc: Document, options: CalendarMorePopoverOptions): HTMLElement {
  const root = doc.createElement('div');
  root.className = 'war-calendar__more-popover';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', options.header);
  const head = doc.createElement('div');
  head.className = 'war-calendar__more-header';
  head.textContent = options.header;
  const close = doc.createElement('button');
  close.type = 'button';
  close.className = 'war-calendar__more-close';
  close.setAttribute('aria-label', 'Close');
  close.textContent = '×';
  close.addEventListener('click', options.onClose);
  head.append(close);
  const list = doc.createElement('ul');
  list.className = 'war-calendar__more-list';
  for (const event of options.events) {
    const li = doc.createElement('li');
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = 'war-calendar__more-event';
    b.dataset.eventId = event.id;
    const content = options.render?.(event);
    if (content === undefined || content === null) b.textContent = event.title;
    else if (typeof content === 'string') b.textContent = content;
    else b.append(content);
    b.addEventListener('click', () => options.onEventClick?.(event));
    li.append(b);
    list.append(li);
  }
  root.append(head, list);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      options.onClose();
    } else if (e.key === 'Tab') {
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0] as HTMLElement;
      const last = items[items.length - 1] as HTMLElement;
      const active = doc.activeElement;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  return root;
}

/** Opens a popover and wires outside-click and focus return; returns a close function. */
export function openCalendarMorePopover(trigger: HTMLElement, host: HTMLElement, options: Omit<CalendarMorePopoverOptions, 'onClose'> & { onClose?: () => void }): () => void {
  const doc = host.ownerDocument;
  let closed = false;
  const outside = (e: Event): void => {
    if (!popover.contains(e.target as Node) && e.target !== trigger) close();
  };
  const close = (): void => {
    if (closed) return;
    closed = true;
    doc.removeEventListener('pointerdown', outside, true);
    popover.remove();
    trigger.focus();
    options.onClose?.();
  };
  const popover = buildCalendarMorePopover(doc, { ...options, onClose: close });
  host.append(popover);
  doc.addEventListener('pointerdown', outside, true);
  popover.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  return close;
}

/** `moreLinkAction`: a handler returning `false` cancels the default action. */
export function calendarMoreLinkDecision(action: 'popover' | 'expand' | 'day' | 'none', handler?: ((date: Date) => boolean | void) | null, date: Date = new Date()): 'popover' | 'expand' | 'day' | 'none' {
  return handler?.(date) === false ? 'none' : action;
}

export type CalendarEventDisplay = 'auto' | 'background' | 'inverse-background';

/** Display mode of an event from `extendedProps.display`. */
export function calendarEventDisplay(event: EventApi): CalendarEventDisplay {
  const v = event.extendedProps.display;
  return v === 'background' || v === 'inverse-background' ? v : 'auto';
}

/** Foreground events (for collision groups and +N counts) and background events (shading). */
export function calendarSplitDisplay(events: readonly EventApi[]): { foreground: EventApi[]; background: EventApi[]; inverse: EventApi[] } {
  const out = { foreground: [] as EventApi[], background: [] as EventApi[], inverse: [] as EventApi[] };
  for (const e of events) {
    const d = calendarEventDisplay(e);
    (d === 'background' ? out.background : d === 'inverse-background' ? out.inverse : out.foreground).push(e);
  }
  return out;
}

/** Ranges of `range` NOT covered by any inverse-background event: the shaded parts. */
export function calendarInverseRanges(range: { start: Date; end: Date }, inverse: readonly EventApi[]): { start: Date; end: Date }[] {
  const covers = inverse
    .map((e) => ({ start: e.start < range.start ? range.start : e.start, end: e.renderEnd > range.end ? range.end : e.renderEnd }))
    .filter((c) => c.start < c.end)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const out: { start: Date; end: Date }[] = [];
  let cursor = range.start;
  for (const c of covers) {
    if (c.start > cursor) out.push({ start: cursor, end: c.start });
    if (c.end > cursor) cursor = c.end;
  }
  if (cursor < range.end) out.push({ start: cursor, end: range.end });
  return out;
}
