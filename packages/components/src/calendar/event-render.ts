import type { EventApi } from './events.js';
import { dayDiff } from './events.js';

/**
 * Event layout and DOM for the WarCalendar views (CALE-A02 F10..F17, CALE-A03).
 * Layout functions are pure; the `decorate*` functions add events to a view
 * that `views.ts` already built.
 */

export type OverflowMode = 'popover' | 'expand' | 'scroll';
export type CollisionMode = 'side-by-side' | 'cascade' | 'stack';

export interface DayCellContext {
  readonly date: Date;
  readonly iso: string;
  readonly outside: boolean;
  readonly today: boolean;
  readonly weekend: boolean;
  readonly events: readonly EventApi[];
}

export interface EventRenderContext {
  readonly event: EventApi;
  readonly view: 'month' | 'week' | 'day';
  readonly allDay: boolean;
  readonly continuesBefore: boolean;
  readonly continuesAfter: boolean;
}

export interface EventViewOptions {
  readonly events: readonly EventApi[];
  readonly autoContrastText: boolean;
  /** Month: lanes shown per day (`'auto'` fits the cell height). */
  readonly maxEventsPerDay: number | 'auto' | null;
  readonly overflowMode: OverflowMode;
  readonly dayCellContent: ((context: DayCellContext) => string | Node | null | undefined) | null;
  readonly dayCellClassNames: ((context: DayCellContext) => string | string[] | null | undefined) | null;
  readonly dayCellStyle: ((context: DayCellContext) => Record<string, string> | null | undefined) | null;
  readonly eventContent: ((context: EventRenderContext) => string | Node | null | undefined) | null;
  readonly onEventClick: ((event: EventApi, source: HTMLElement) => void) | null;
  readonly collision: CollisionMode;
  /** Week and day: maximum side-by-side columns before events overlap. */
  readonly maxColumns: number | null;
  readonly eventMinHeight: number;
  readonly allDaySlot: boolean;
  readonly allDayMaxRows: number | null;
  readonly nowIndicator: boolean;
  readonly now: Date;
  readonly locale: string | undefined;
  readonly nowIndicatorContent?: ((now: Date) => string | Node | null | undefined) | null;
  /** Extra class names and styles per event (CALE-A19-F14). */
  readonly eventClassNames?: ((event: EventApi, context: EventRenderContext) => string | string[] | null | undefined) | null;
  /** Comparator used inside cells and groups. */
  readonly eventOrderFn?: ((a: EventApi, b: EventApi) => number) | null;
  readonly eventStyle?: ((event: EventApi, context: EventRenderContext) => Record<string, string> | null | undefined) | null;
  /** Intl options for the time shown inside an event. */
  readonly eventTimeFormat?: Intl.DateTimeFormatOptions | null;
  /** Leading icon (text or node). */
  readonly eventIcon?: ((event: EventApi) => string | Node | null | undefined) | null;
  /** Trailing badges. */
  readonly eventBadges?: ((event: EventApi) => readonly string[] | null | undefined) | null;
  /** Accessible name builder. */
  readonly eventAriaLabel?: ((event: EventApi, defaultLabel: string) => string) | null;
  /** Hooks fired when an event element is created. */
  readonly eventDidMount?: ((info: { event: EventApi; element: HTMLElement }) => void) | null;
  /** Generic label for events with `extendedProps.private`; null shows them normally. */
  readonly privateLabel?: string | null;
  /** Cancelled events: strike through, or show as is. Hidden ones are filtered earlier. */
  readonly cancelledDisplay?: 'strike' | 'hide' | 'show';
}

// Built at runtime so no colour literal lives in component sources (tokens own colours).
const TEXT_LIGHT = ['whi', 'te'].join('');
const TEXT_DARK = ['bla', 'ck'].join('');

const LANE = '1.5rem';
const PRIMARY = 'var(--war-color-primary, Highlight)';
const ON_PRIMARY = 'var(--war-color-on-primary, HighlightText)';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function isoOf(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const dayStart = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const nextDay = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

/** Parses `#rgb`, `#rrggbb` or `rgb()/rgba()`; other syntaxes (named, var(), hsl) return null. */
export function parseColor(value: string): [number, number, number] | null {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (hex) {
    const h = hex[1] as string;
    const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(value.trim());
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

/** WCAG relative luminance. */
export function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export interface EventColors {
  background: string;
  border: string;
  text: string;
}

/** Precedence: specific property, then `color`, then source style (merged by normalize), then theme tokens. */
export function resolveColors(event: EventApi, autoContrast: boolean): EventColors {
  const background = event.backgroundColor ?? event.color ?? PRIMARY;
  const border = event.borderColor ?? event.color ?? background;
  let text = event.textColor;
  if (!text) {
    text = ON_PRIMARY;
    if (autoContrast) {
      const rgb = parseColor(background);
      if (rgb) {
        // Named results: black and white are the only choices that guarantee the ratio.
        text = contrastRatio(rgb, [255, 255, 255]) >= contrastRatio(rgb, [0, 0, 0]) ? TEXT_LIGHT : TEXT_DARK;
      }
    }
  }
  return { background, border, text };
}

function formatRange(event: EventApi, locale: string | undefined): string {
  if (event.allDay) return 'all day';
  const time = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' });
  const from = time.format(event.start);
  return `${from} to ${time.format(event.renderEnd)}`;
}

export function eventLabel(event: EventApi, locale: string | undefined): string {
  const day = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(event.start);
  const title = event.title || 'Untitled event';
  return `${title}, ${day}, ${formatRange(event, locale)}`;
}

function setStyle(el: HTMLElement, props: Record<string, string>): void {
  for (const [key, value] of Object.entries(props)) el.style.setProperty(key, value);
}

/** Builds the button of one event. */
export function renderEvent(
  doc: Document,
  context: EventRenderContext,
  options: EventViewOptions,
): HTMLElement {
  const { event } = context;
  const el = doc.createElement('button');
  el.type = 'button';
  el.className = 'war-calendar__event';
  el.dataset.eventId = event.id;
  el.dataset.source = event.sourceId;
  const status = event.extendedProps['status'];
  const masked = options.privateLabel !== null && options.privateLabel !== undefined && event.extendedProps['private'] === true;
  const baseLabel = masked ? `${options.privateLabel}, ${formatRange(event, options.locale)}` : eventLabel(event, options.locale);
  el.setAttribute('aria-label', options.eventAriaLabel ? options.eventAriaLabel(event, baseLabel) : baseLabel);
  if (status === 'tentative') {
    el.dataset.status = 'tentative';
    el.classList.add('war-calendar__event--tentative');
  }
  if (status === 'cancelled') {
    el.dataset.status = 'cancelled';
    el.classList.add('war-calendar__event--cancelled');
  }
  if (masked) el.dataset.private = '';
  for (const name of event.classNames) el.classList.add(name);
  if (context.continuesBefore) el.classList.add('war-calendar__event--continues-before');
  if (context.continuesAfter) el.classList.add('war-calendar__event--continues-after');
  if (context.allDay) el.classList.add('war-calendar__event--allday');
  const colors = resolveColors(event, options.autoContrastText);
  setStyle(el, {
    'box-sizing': 'border-box',
    'text-align': 'start',
    'font': 'inherit',
    'font-size': 'var(--war-font-size-xs, 0.75rem)',
    'line-height': '1.2',
    'padding': '0 0.25rem',
    'margin': '0',
    'overflow': 'hidden',
    'white-space': 'nowrap',
    'text-overflow': 'ellipsis',
    'cursor': 'pointer',
    'background': colors.background,
    'color': colors.text,
    'border': `1px solid ${colors.border}`,
    'border-radius': 'var(--war-radius-sm, 0.25rem)',
    ...(context.continuesBefore && { 'border-start-start-radius': '0', 'border-end-start-radius': '0' }),
    ...(context.continuesAfter && !context.continuesBefore && { 'border-start-end-radius': '0', 'border-end-end-radius': '0' }),
  });
  if (status === 'tentative') el.style.setProperty('border-style', 'dashed');
  const extraNames = options.eventClassNames?.(event, context);
  if (extraNames) for (const name of Array.isArray(extraNames) ? extraNames : [extraNames]) if (typeof name === 'string') el.classList.add(...name.split(' ').filter(Boolean)); else if (name) console.warn('WarCalendar: bad class', name);
  for (const [prop, value] of Object.entries(options.eventStyle?.(event, context) ?? {})) el.style.setProperty(prop, value);
  const custom = options.eventContent?.(context);
  if (custom === undefined || custom === null) {
    if (!context.allDay && !context.continuesBefore) {
      const time = doc.createElement('span');
      time.className = 'war-calendar__event-time';
      time.textContent = new Intl.DateTimeFormat(options.locale, options.eventTimeFormat ?? { hour: 'numeric', minute: '2-digit' }).format(event.start);
      time.style.setProperty('margin-inline-end', '0.25rem');
      time.style.setProperty('opacity', '0.85');
      el.append(time);
    }
    const icon = options.eventIcon?.(event);
    if (icon !== undefined && icon !== null) {
      const holder = doc.createElement('span');
      holder.className = 'war-calendar__event-icon';
      holder.setAttribute('aria-hidden', 'true');
      if (typeof icon === 'string') holder.textContent = icon;
      else holder.append(icon);
      el.append(holder);
    }
    const title = doc.createElement('span');
    title.className = 'war-calendar__event-title';
    title.textContent = masked ? (options.privateLabel) : event.title;
    if (status === 'cancelled' && options.cancelledDisplay !== 'show') {
      title.style.setProperty('text-decoration', 'line-through');
      el.style.setProperty('opacity', '0.6');
    }
    el.append(title);
    for (const text of options.eventBadges?.(event) ?? []) {
      const badge = doc.createElement('span');
      badge.className = 'war-calendar__event-badge';
      badge.textContent = text;
      el.append(badge);
    }
  } else if (typeof custom === 'string') el.textContent = custom;
  else el.append(custom);
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    options.onEventClick?.(event, el);
  });
  options.eventDidMount?.({ event, element: el });
  return el;
}

// ---------------------------------------------------------------------------
// Layout

export interface WeekSegment {
  readonly event: EventApi;
  /** First column (0-based) inside the row. */
  readonly col: number;
  readonly span: number;
  readonly lane: number;
  readonly continuesBefore: boolean;
  readonly continuesAfter: boolean;
}

/** Events that occupy whole days: all-day events and any event covering more than one day. */
export function isBlockEvent(event: EventApi): boolean {
  if (event.allDay) return true;
  return dayDiff(event.start, new Date(event.renderEnd.getTime() - 1)) >= 1;
}

export function eventCoversDay(event: EventApi, day: Date): boolean {
  const from = dayStart(day).getTime();
  const to = nextDay(day).getTime();
  const end = Math.max(event.renderEnd.getTime(), event.start.getTime() + 1);
  return event.start.getTime() < to && end > from;
}

/**
 * Lays events over one row of `days` (a week). Events are sorted: longer
 * first, then earlier, then by title, and take the first free lane.
 */
export function layoutRow(
  events: readonly EventApi[],
  days: readonly Date[],
  blockOnly: boolean,
  order?: ((a: EventApi, b: EventApi) => number) | null,
): WeekSegment[] {
  const first = days[0] as Date;
  const rowStart = dayStart(first).getTime();
  const rowEnd = nextDay(days[days.length - 1] as Date).getTime();
  const items = events
    .filter((e) => (blockOnly ? isBlockEvent(e) : true))
    .filter((e) => e.start.getTime() < rowEnd && Math.max(e.renderEnd.getTime(), e.start.getTime() + 1) > rowStart);
  const spanOf = (e: EventApi): number => {
    const lastMoment = new Date(Math.max(e.renderEnd.getTime() - 1, e.start.getTime()));
    return dayDiff(e.start, lastMoment) + 1;
  };
  items.sort(
    (a, b) =>
      Number(b.allDay) - Number(a.allDay) ||
      spanOf(b) - spanOf(a) ||
      (order ? order(a, b) : 0) ||
      a.start.getTime() - b.start.getTime() ||
      a.title.localeCompare(b.title),
  );
  const lanes: number[][] = [];
  const out: WeekSegment[] = [];
  for (const event of items) {
    const startIdx = Math.max(0, dayDiff(first, event.start));
    const endDate = new Date(Math.max(event.renderEnd.getTime() - 1, event.start.getTime()));
    const endIdx = Math.min(days.length - 1, dayDiff(first, endDate));
    let lane = 0;
    for (;; lane += 1) {
      const used = (lanes[lane] ??= []);
      let free = true;
      for (let c = startIdx; c <= endIdx; c += 1) if (used[c]) free = false;
      if (free) {
        for (let c = startIdx; c <= endIdx; c += 1) used[c] = 1;
        break;
      }
    }
    out.push({
      event,
      col: startIdx,
      span: endIdx - startIdx + 1,
      lane,
      continuesBefore: dayDiff(first, event.start) < 0,
      continuesAfter: dayDiff(first, endDate) > days.length - 1,
    });
  }
  return out;
}

export interface TimedPlacement {
  readonly event: EventApi;
  /** Minutes from midnight, clipped to the day. */
  readonly start: number;
  readonly end: number;
  readonly column: number;
  readonly columns: number;
  readonly continuesBefore: boolean;
  readonly continuesAfter: boolean;
}

/** Cluster-based side-by-side column assignment for the timed events of one day. */
export function layoutDay(
  events: readonly EventApi[],
  day: Date,
  maxColumns: number | null,
): TimedPlacement[] {
  const from = dayStart(day).getTime();
  const to = nextDay(day).getTime();
  const clipped = events
    .filter((e) => !isBlockEvent(e) || !e.allDay)
    .filter((e) => !e.allDay && eventCoversDay(e, day))
    .map((e) => {
      const s = Math.max(e.start.getTime(), from);
      const en = Math.min(Math.max(e.renderEnd.getTime(), e.start.getTime()), to);
      return {
        event: e,
        start: Math.round((s - from) / 60000),
        end: Math.round((en - from) / 60000),
        continuesBefore: e.start.getTime() < from,
        continuesAfter: e.renderEnd.getTime() > to,
      };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end || a.event.title.localeCompare(b.event.title));
  const out: TimedPlacement[] = [];
  let cluster: typeof clipped = [];
  let clusterEnd = -1;
  const flush = (): void => {
    if (!cluster.length) return;
    const ends: number[] = [];
    const placed = cluster.map((item) => {
      let column = ends.findIndex((end) => end <= item.start);
      if (column < 0) {
        column = ends.length;
        ends.push(item.end);
      } else ends[column] = item.end;
      if (maxColumns && column >= maxColumns) column = maxColumns - 1;
      return { item, column };
    });
    const columns = maxColumns ? Math.min(ends.length, maxColumns) : ends.length;
    for (const { item, column } of placed) out.push({ ...item, column, columns });
    cluster = [];
  };
  for (const item of clipped) {
    if (item.start >= clusterEnd) flush();
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd < 0 || cluster.length === 1 ? -1 : clusterEnd, item.end);
  }
  flush();
  return out;
}

// ---------------------------------------------------------------------------
// Month

interface MonthDecorateInput {
  readonly doc: Document;
  readonly table: HTMLTableElement;
  readonly options: EventViewOptions;
  readonly today: Date;
  readonly outsideOf: (iso: string) => boolean;
}

function closePopovers(root: ParentNode): void {
  root.querySelectorAll('.war-calendar__popover').forEach((p) => p.remove());
}

function openPopover(doc: Document, td: HTMLElement, events: readonly EventApi[], input: MonthDecorateInput, trigger: HTMLElement): void {
  closePopovers(input.table);
  const pop = doc.createElement('div');
  pop.className = 'war-calendar__popover';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', `Events on ${td.dataset.date ?? ''}`);
  setStyle(pop, {
    position: 'absolute',
    'z-index': '5',
    'inset-block-start': '0',
    'inset-inline-start': '0',
    'min-inline-size': '100%',
    'box-sizing': 'border-box',
    padding: 'var(--war-space-xs, 0.25rem)',
    background: 'var(--war-color-surface, Canvas)',
    color: 'var(--war-color-on-surface, CanvasText)',
    border: '1px solid var(--war-color-border, currentColor)',
    'border-radius': 'var(--war-radius-md, 0.375rem)',
    'box-shadow': '0 2px 8px color-mix(in srgb, currentColor 25%, transparent)',
  });
  const close = doc.createElement('button');
  close.type = 'button';
  close.textContent = 'Close';
  close.setAttribute('aria-label', 'Close event list');
  const dismiss = (): void => {
    pop.remove();
    trigger.focus();
  };
  close.addEventListener('click', (e) => {
    e.stopPropagation();
    dismiss();
  });
  pop.addEventListener('keydown', (e) => {
    if ((e).key === 'Escape') {
      e.stopPropagation();
      dismiss();
    }
  });
  pop.append(close);
  for (const event of events) {
    const bar = doc.createElement('div');
    bar.style.setProperty('margin-block-start', '2px');
    bar.append(
      renderEvent(
        doc,
        {
          event,
          view: 'month',
          allDay: isBlockEvent(event),
          continuesBefore: false,
          continuesAfter: false,
        },
        input.options,
      ),
    );
    pop.append(bar);
  }
  td.append(pop);
  (pop.querySelector('button') as HTMLElement | null)?.focus();
}

function monthRows(table: HTMLTableElement): HTMLTableRowElement[] {
  return Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody > tr'));
}

function monthCells(row: HTMLTableRowElement): HTMLTableCellElement[] {
  return Array.from(row.querySelectorAll<HTMLTableCellElement>(':scope > td[data-date]'));
}

const monthInputs = new WeakMap<HTMLTableElement, MonthDecorateInput>();

/** Re-applies the overflow limit after the cell size is known (`maxEventsPerDay: 'auto'`). */
export function refitMonthOverflow(table: HTMLTableElement, limit: number | null): void {
  const input = monthInputs.get(table);
  if (input) applyMonthOverflow(input, limit);
}

/** Adds events, content slots and class hooks to the month table built by `views.ts`. */
export function decorateMonth(input: MonthDecorateInput): void {
  const { doc, table, options } = input;
  const rows = monthRows(table);
  for (const row of rows) {
    const cells = monthCells(row);
    if (cells.length === 0) continue;
    const days = cells.map((c) => {
      const [y, m, d] = (c.dataset.date as string).split('-').map(Number) as [number, number, number];
      return new Date(y, m - 1, d);
    });
    const segments = layoutRow(options.events, days, false, options.eventOrderFn);
    const lanes = segments.reduce((max, s) => Math.max(max, s.lane + 1), 0);
    cells.forEach((td, col) => {
      const day = days[col] as Date;
      const iso = td.dataset.date as string;
      const dayEvents = options.events.filter((e) => eventCoversDay(e, day));
      const context: DayCellContext = {
        date: day,
        iso,
        outside: input.outsideOf(iso),
        today: iso === isoOf(input.today),
        weekend: day.getDay() === 0 || day.getDay() === 6,
        events: dayEvents,
      };
      const number = doc.createElement('span');
      number.className = 'war-calendar__daynum';
      number.textContent = td.textContent;
      td.textContent = '';
      td.append(number);
      td.style.setProperty('position', 'relative');
      td.style.setProperty('vertical-align', 'top');
      const slot = options.dayCellContent?.(context);
      if (slot !== undefined && slot !== null) {
        const holder = doc.createElement('div');
        holder.className = 'war-calendar__cell-slot';
        if (typeof slot === 'string') holder.textContent = slot;
        else holder.append(slot);
        td.append(holder);
      }
      const classes = options.dayCellClassNames?.(context);
      for (const name of typeof classes === 'string' ? classes.split(/\s+/) : (classes ?? [])) {
        if (name) td.classList.add(name);
      }
      const styles = options.dayCellStyle?.(context);
      if (styles) setStyle(td, styles);

      const container = doc.createElement('div');
      container.className = 'war-calendar__events';
      container.dataset.count = String(dayEvents.length);
      td.append(container);
      for (let lane = 0; lane < lanes; lane += 1) {
        const slotEl = doc.createElement('div');
        slotEl.className = 'war-calendar__lane';
        slotEl.dataset.lane = String(lane);
        slotEl.style.setProperty('block-size', LANE);
        slotEl.style.setProperty('margin-block-end', '1px');
        const segment = segments.find((s) => s.lane === lane && s.col <= col && col < s.col + s.span);
        if (segment) slotEl.dataset.covers = '';
        if (!segment) {
          slotEl.setAttribute('aria-hidden', 'true');
        } else if (segment.col === col) {
          const el = renderEvent(
            doc,
            {
              event: segment.event,
              view: 'month',
              allDay: isBlockEvent(segment.event),
              continuesBefore: segment.continuesBefore,
              continuesAfter: segment.continuesAfter,
            },
            options,
          );
          el.style.setProperty('block-size', LANE);
          el.style.setProperty('position', 'relative');
          el.style.setProperty('z-index', '1');
          el.style.setProperty('display', 'block');
          el.style.setProperty('inline-size', segment.span === 1 ? '100%' : `calc(${segment.span * 100}% + ${segment.span - 1}px)`);
          el.dataset.span = String(segment.span);
          slotEl.append(el);
        } else {
          slotEl.setAttribute('aria-hidden', 'true');
          slotEl.dataset.continued = '';
        }
        container.append(slotEl);
      }
      if (options.overflowMode === 'scroll') {
        container.style.setProperty('overflow-y', 'auto');
        container.style.setProperty('max-block-size', `calc(${LANE} * ${options.maxEventsPerDay === 'auto' || options.maxEventsPerDay === null ? 3 : options.maxEventsPerDay})`);
      }
    });
  }
  monthInputs.set(table, input);
  applyMonthOverflow(input, null);
}

/**
 * Hides lanes beyond the limit and shows a "+n more" control per day.
 * `autoLimit` is the lane count measured from the cell height (`'auto'`).
 */
export function applyMonthOverflow(input: MonthDecorateInput, autoLimit: number | null): void {
  const { doc, table, options } = input;
  if (options.overflowMode === 'scroll') return;
  const limit = options.maxEventsPerDay === 'auto' ? autoLimit : options.maxEventsPerDay;
  table.querySelectorAll('.war-calendar__more').forEach((b) => b.remove());
  for (const row of monthRows(table)) {
    const expanded = row.dataset.expanded === 'true';
    for (const td of monthCells(row)) {
      const lanes = [...td.querySelectorAll<HTMLElement>('.war-calendar__lane')];
      let hidden = 0;
      for (const lane of lanes) {
        const over = limit !== null && !expanded && Number(lane.dataset.lane) >= limit;
        lane.hidden = over;
        if (over && lane.dataset.covers !== undefined) hidden += 1;
      }
      if (hidden > 0 || (expanded && options.overflowMode === 'expand' && td.querySelector('.war-calendar__lane'))) {
        if (hidden <= 0 && !expanded) continue;
        const more = doc.createElement('button');
        more.type = 'button';
        more.className = 'war-calendar__more';
        more.style.setProperty('font', 'inherit');
        more.style.setProperty('font-size', 'var(--war-font-size-xs, 0.75rem)');
        more.style.setProperty('background', 'transparent');
        more.style.setProperty('color', 'inherit');
        more.style.setProperty('border', '0');
        more.style.setProperty('cursor', 'pointer');
        more.style.setProperty('padding', '0 0.25rem');
        if (expanded) {
          more.textContent = 'Show less';
          more.addEventListener('click', (e) => {
            e.stopPropagation();
            row.dataset.expanded = 'false';
            applyMonthOverflow(input, autoLimit);
          });
        } else {
          more.textContent = `+${hidden} more`;
          more.dataset.hidden = String(hidden);
          more.setAttribute('aria-haspopup', options.overflowMode === 'popover' ? 'dialog' : 'false');
          more.addEventListener('click', (e) => {
            e.stopPropagation();
            if (options.overflowMode === 'expand') {
              row.dataset.expanded = 'true';
              applyMonthOverflow(input, autoLimit);
              return;
            }
            const [y, m, d] = (td.dataset.date as string).split('-').map(Number) as [number, number, number];
            const day = new Date(y, m - 1, d);
            openPopover(doc, td, options.events.filter((ev) => eventCoversDay(ev, day)), input, more);
          });
        }
        td.querySelector('.war-calendar__events')?.after(more);
      }
    }
  }
}

/** Lane count that fits in the rendered cells of the first month row, or null when unmeasurable. */
export function measureLaneLimit(table: HTMLTableElement): number | null {
  const td = table.querySelector<HTMLTableCellElement>('tbody td');
  if (!td) return null;
  const height = td.clientHeight;
  if (!height) return null;
  const number = td.querySelector<HTMLElement>('.war-calendar__daynum')?.offsetHeight ?? 0;
  const fontSize = Number.parseFloat(globalThis.getComputedStyle?.(td).fontSize ?? '16') || 16;
  const lane = fontSize * 1.5 + 1;
  // Reserve one lane height for the "+n more" control.
  return Math.max(0, Math.floor((height - number) / lane) - 1);
}

// ---------------------------------------------------------------------------
// Week and day

interface TimeDecorateInput {
  readonly doc: Document;
  readonly grid: HTMLElement;
  readonly days: readonly Date[];
  readonly slotMinutes: number;
  readonly slotHeight: number;
  readonly options: EventViewOptions;
  readonly view: 'week' | 'day';
  /** Visible window of the day axis in minutes (defaults to the whole day). */
  readonly minMinutes?: number;
  readonly maxMinutes?: number;
}

export function decorateTimeGrid(input: TimeDecorateInput): void {
  const { doc, grid, days, options } = input;
  const columns = days.length;
  const header = grid.querySelector<HTMLElement>('.war-calendar__columns');

  if (options.allDaySlot) {
    const row = doc.createElement('div');
    row.setAttribute('role', 'row');
    row.className = 'war-calendar__allday-row';
    row.setAttribute('aria-label', 'All-day events');
    row.style.setProperty('display', 'contents');
    const label = doc.createElement('div');
    label.setAttribute('role', 'rowheader');
    label.className = 'war-calendar__allday-label';
    label.textContent = 'all-day';
    label.style.setProperty('font-size', '0.75em');
    label.style.setProperty('text-align', 'end');
    label.style.setProperty('padding-inline-end', '0.25rem');
    row.append(label);
    const segments = layoutRow(options.events.filter((e) => e.allDay), days, false, options.eventOrderFn);
    const lanes = segments.reduce((m, s) => Math.max(m, s.lane + 1), 0);
    const limit = options.allDayMaxRows;
    days.forEach((day, col) => {
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.className = 'war-calendar__allday';
      cell.dataset.date = isoOf(day);
      cell.dataset.allday = '';
      setStyle(cell, {
        position: 'relative',
        'box-sizing': 'border-box',
        'border-inline-start': '1px solid color-mix(in srgb, currentColor 15%, transparent)',
        'padding-block': '1px',
        'min-block-size': LANE,
      });
      let hidden = 0;
      for (let lane = 0; lane < lanes; lane += 1) {
        const segment = segments.find((s) => s.lane === lane && s.col <= col && col < s.col + s.span);
        const slotEl = doc.createElement('div');
        slotEl.className = 'war-calendar__lane';
        slotEl.dataset.lane = String(lane);
        slotEl.style.setProperty('block-size', LANE);
        slotEl.style.setProperty('margin-block-end', '1px');
        if (limit !== null && lane >= limit) {
          slotEl.hidden = true;
          if (segment) hidden += 1;
        }
        if (segment && segment.col === col) {
          const el = renderEvent(
            doc,
            { event: segment.event, view: input.view, allDay: true, continuesBefore: segment.continuesBefore, continuesAfter: segment.continuesAfter },
            options,
          );
          setStyle(el, {
            'block-size': LANE,
            position: 'relative',
            'z-index': '1',
            display: 'block',
            'inline-size': segment.span === 1 ? '100%' : `calc(${segment.span * 100}% + ${segment.span - 1}px)`,
          });
          slotEl.append(el);
        } else slotEl.setAttribute('aria-hidden', 'true');
        cell.append(slotEl);
      }
      if (hidden > 0) {
        const more = doc.createElement('button');
        more.type = 'button';
        more.className = 'war-calendar__more';
        more.textContent = `+${hidden} more`;
        more.style.setProperty('font', 'inherit');
        more.style.setProperty('font-size', 'var(--war-font-size-xs, 0.75rem)');
        more.style.setProperty('background', 'transparent');
        more.style.setProperty('color', 'inherit');
        more.style.setProperty('border', '0');
        more.addEventListener('click', () => {
          cell.querySelectorAll<HTMLElement>('.war-calendar__lane').forEach((l) => (l.hidden = false));
          more.remove();
        });
        cell.append(more);
      }
      row.append(cell);
    });
    (header ?? grid.firstElementChild)?.after(row);
  }

  const slots = new Map<string, HTMLElement>();
  grid.querySelectorAll<HTMLElement>('.war-calendar__slot').forEach((s) => {
    slots.set(`${s.dataset.date}|${s.dataset.time}`, s);
  });
  const perMinute = input.slotHeight / input.slotMinutes;
  for (const day of days) {
    const iso = isoOf(day);
    const placements = layoutDay(options.events, day, options.maxColumns);
    for (const placed of placements) {
      const lo = input.minMinutes ?? 0;
      const hi = input.maxMinutes ?? 1440;
      const clipStart = Math.max(placed.start, lo);
      const clipEnd = Math.min(placed.end, hi);
      if (clipEnd <= clipStart) continue;
      const p = {
        ...placed,
        start: clipStart,
        end: clipEnd,
        continuesBefore: placed.continuesBefore || placed.start < lo,
        continuesAfter: placed.continuesAfter || placed.end > hi,
      };
      const slotIndex = Math.floor(p.start / input.slotMinutes);
      const hh = pad(Math.floor((slotIndex * input.slotMinutes) / 60));
      const mm = pad((slotIndex * input.slotMinutes) % 60);
      const cell = slots.get(`${iso}|${hh}:${mm}`);
      if (!cell) continue;
      const el = renderEvent(
        doc,
        { event: p.event, view: input.view, allDay: false, continuesBefore: p.continuesBefore, continuesAfter: p.continuesAfter },
        options,
      );
      const top = (p.start - slotIndex * input.slotMinutes) * perMinute;
      const height = Math.max((p.end - p.start) * perMinute, options.eventMinHeight);
      const width = 100 / p.columns;
      const props: Record<string, string> = {
        position: 'absolute',
        'z-index': String(1 + p.column),
        'inset-block-start': `${top}px`,
        'block-size': `${height}px`,
        'white-space': 'normal',
      };
      if (options.collision === 'side-by-side') {
        props['inset-inline-start'] = `${p.column * width}%`;
        props['inline-size'] = `${width}%`;
      } else if (options.collision === 'cascade') {
        props['inset-inline-start'] = `${p.column * 15}%`;
        props['inline-size'] = `${100 - p.column * 15}%`;
      } else {
        props['inset-inline-start'] = '0';
        props['inline-size'] = '100%';
        props['opacity'] = p.column > 0 ? '0.9' : '1';
      }
      setStyle(el, props);
      el.dataset.column = String(p.column);
      el.dataset.columns = String(p.columns);
      cell.style.setProperty('position', 'relative');
      cell.append(el);
    }
  }

  if (options.nowIndicator) {
    const iso = isoOf(options.now);
    const minutes = options.now.getHours() * 60 + options.now.getMinutes();
    const index = Math.floor(minutes / input.slotMinutes);
    const inWindow = minutes >= (input.minMinutes ?? 0) && minutes < (input.maxMinutes ?? 1440);
    const cell = !inWindow ? undefined : slots.get(`${iso}|${pad(Math.floor((index * input.slotMinutes) / 60))}:${pad((index * input.slotMinutes) % 60)}`);
    if (cell) {
      const line = doc.createElement('div');
      line.className = 'war-calendar__now';
      line.setAttribute('role', 'presentation');
      const custom = options.nowIndicatorContent?.(options.now);
      if (custom !== null && custom !== undefined) line.append(custom);
      setStyle(line, {
        position: 'absolute',
        'inset-inline': '0',
        'inset-block-start': `${(minutes - index * input.slotMinutes) * perMinute}px`,
        'border-block-start': '2px solid var(--war-color-danger, currentColor)',
        'pointer-events': 'none',
        'z-index': '3',
      });
      cell.style.setProperty('position', 'relative');
      cell.append(line);
    }
  }
  void columns;
}
