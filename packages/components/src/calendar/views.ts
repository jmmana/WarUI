import { addUnits, monthGrid, wallParts } from '@warlockcode/warui-core';
import { formatTime, parseTime } from './time-grid.js';
import { decorateMonth, decorateTimeGrid, type EventViewOptions } from './event-render.js';
import { businessActive, businessRanges, insideBusiness } from './business-hours.js';
import type { ExtraOptions, SlotContext } from './extra-options.js';
import { dateFromIso, isDateDisabled } from './selection.js';

/** Extra grid options and callbacks handed to the view builders. */
export interface ViewExtras {
  readonly options: ExtraOptions;
  readonly locale?: string | undefined;
  /** Month: collapse event bars into a count. */
  readonly compact: boolean;
  readonly onNavLink: ((date: Date) => void) | null;
}

export interface DayLayout {
  readonly dayCount: number | null;
  readonly hiddenDays: readonly number[];
}

const NO_LAYOUT: DayLayout = { dayCount: null, hiddenDays: [] };

/** Visible weekday set after `weekends: false` is applied to `hiddenDays`. */
export function effectiveHiddenDays(options: Pick<ExtraOptions, 'hiddenDays' | 'weekends'>): number[] {
  const hidden = new Set(options.hiddenDays);
  if (!options.weekends) {
    hidden.add(0);
    hidden.add(6);
  }
  return hidden.size >= 7 ? [] : [...hidden];
}

/** Slot window in minutes, aligned to whole slots and clamped to the day. */
export function slotWindow(options: Pick<ExtraOptions, 'slotMinTime' | 'slotMaxTime'>, slotMinutes: number): { min: number; max: number } {
  const lo = parseTime(options.slotMinTime) ?? 0;
  const hi = parseTime(options.slotMaxTime) ?? 1440;
  const min = Math.min(Math.floor(lo / slotMinutes) * slotMinutes, 1440 - slotMinutes);
  const max = Math.min(Math.ceil(hi / slotMinutes) * slotMinutes, 1440);
  return max > min ? { min, max } : { min: 0, max: 1440 };
}


/** DOM builders and date maths for the WarCalendar month, week and day views. */

export type CalendarView = 'month' | 'week' | 'day';

export interface ViewContext {
  readonly view: CalendarView;
  /** Any date inside the displayed period. */
  readonly date: Date;
  readonly today: Date;
  readonly fixedWeeks: boolean;
  readonly slotMinutes: number;
  readonly slotHeight: number;
  readonly title: string;
  /** Instance id; prefixes the generated DOM ids. */
  readonly id: string;
  /** Events and event rendering options; omitted when the calendar has none. */
  readonly eventView?: EventViewOptions;
  /** Grid, selection and hook options; omitted for the defaults. */
  readonly extra?: ViewExtras;
}

/** A wall time is the UTC millisecond value of local date fields (see WarDateTimePicker). */
const toWall = (date: Date): number =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

function fromWall(wall: number): Date {
  const p = wallParts(wall);
  return new Date(p.year, p.month - 1, p.day);
}

const pad = (value: number, size: number): string => String(value).padStart(size, '0');

export function isoDate(date: Date): string {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

export function isTimeGrid(view: CalendarView): boolean {
  return view !== 'month';
}

/** Moves a date by whole periods of the view; the day of month is clamped. */
export function shiftDate(date: Date, view: CalendarView, delta: number, days?: number): Date {
  if (days !== undefined && view !== 'month') {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta * days);
  }
  const unit = view === 'month' ? 'month' : view === 'week' ? 'week' : 'day';
  return fromWall(addUnits(toWall(date), delta, unit));
}

/** Days a navigation step moves in a time-grid view when the span is not a calendar week. */
export function stepDays(view: CalendarView, layout: DayLayout, increment: 'view' | number): number | undefined {
  if (view === 'month') return undefined;
  const span = view === 'day' ? 1 : layout.dayCount ?? 7;
  if (increment !== 'view') return increment;
  return view === 'week' && layout.dayCount === null ? undefined : span;
}

/** Days shown by a view (weeks start on Sunday). */
export function viewDays(date: Date, view: CalendarView, layout: DayLayout = NO_LAYOUT): Date[] {
  if (view === 'day') return [fromWall(toWall(date))];
  const count = layout.dayCount ?? 7;
  const first = layout.dayCount === null || count === 7 ? date.getDate() - date.getDay() : date.getDate();
  const days = Array.from(
    { length: count },
    (_, i) => new Date(date.getFullYear(), date.getMonth(), first + i),
  );
  const visible = days.filter((day) => !layout.hiddenDays.includes(day.getDay()));
  return visible.length > 0 ? visible : days;
}

export function viewTitle(view: CalendarView, date: Date, layout: DayLayout = NO_LAYOUT): string {
  if (view === 'month') {
    return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date);
  }
  if (view === 'day') {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(date);
  }
  const days = viewDays(date, 'week', layout);
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).formatRange(
    days[0] as Date,
    days[days.length - 1] as Date,
  );
}

const COLUMN_HEAD =
  'position:static;z-index:2;background:var(--war-cal-header-bg,Canvas);color:inherit;text-align:center;font-weight:normal';

function styleColumnHead(cell: HTMLElement): void {
  cell.dataset.colhead = '';
  cell.style.cssText = COLUMN_HEAD;
}

export function buildMonth(doc: Document, ctx: ViewContext): HTMLElement {
  const year = ctx.date.getFullYear();
  const month = ctx.date.getMonth();
  const table = doc.createElement('table');
  table.className = 'war-calendar__grid';
  table.setAttribute('aria-label', ctx.title);
  table.id = `${ctx.id}-grid`;
  table.style.cssText = 'inline-size:100%;border-collapse:separate;border-spacing:0';

  const short = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
  const long = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
  const headRow = table.createTHead().insertRow();
  for (let i = 0; i < 7; i += 1) {
    const day = new Date(2023, 0, 1 + i); // 2023-01-01 is a Sunday
    const th = doc.createElement('th');
    th.scope = 'col';
    th.textContent = short.format(day);
    th.setAttribute('aria-label', long.format(day));
    styleColumnHead(th);
    headRow.append(th);
  }

  const todayIso = isoDate(ctx.today);
  const tbody = table.createTBody();
  for (const week of monthGrid(year, month + 1, { weekStartsOn: 0, fixedWeeks: ctx.fixedWeeks })) {
    const row = tbody.insertRow();
    row.style.setProperty('break-inside', 'avoid');
    for (const cell of week) {
      const td = doc.createElement('td');
      const iso = `${pad(cell.year, 4)}-${pad(cell.month, 2)}-${pad(cell.day, 2)}`;
      td.className = 'war-calendar__day';
      td.dataset.date = iso;
      td.textContent = String(cell.day);
      if (cell.outside) td.classList.add('war-calendar__day--outside');
      if (iso === todayIso) td.setAttribute('aria-current', 'date');
      if (ctx.extra && isDateDisabled(ctx.extra.options, dateFromIso(iso))) {
        td.dataset.disabled = '';
        td.setAttribute('aria-disabled', 'true');
        td.classList.add('war-calendar__day--disabled');
        td.style.setProperty('opacity', '0.4');
      }
      row.append(td);
    }
  }
  if (ctx.eventView) {
    decorateMonth({
      doc,
      table,
      options: ctx.eventView,
      today: ctx.today,
      outsideOf: (iso) =>
        table.querySelector(`[data-date="${iso}"]`)?.classList.contains('war-calendar__day--outside') ?? false,
    });
  }
  if (ctx.extra?.compact) compactMonth(table);
  return table;
}

/** Replaces the event bars of every month cell with a count badge. */
function compactMonth(table: HTMLElement): void {
  table.classList.add('war-calendar__grid--compact');
  table.querySelectorAll<HTMLElement>('td[data-date]').forEach((td) => {
    const holder = td.querySelector<HTMLElement>('.war-calendar__events');
    const count = Number(holder?.dataset.count ?? 0);
    td.querySelectorAll<HTMLElement>('.war-calendar__events, .war-calendar__more').forEach((el) => {
      el.style.setProperty('display', 'none');
    });
    if (count === 0) return;
    const badge = td.ownerDocument.createElement('span');
    badge.className = 'war-calendar__badge';
    badge.textContent = String(count);
    badge.setAttribute('aria-label', `${count} ${count === 1 ? 'event' : 'events'}`);
    badge.style.cssText =
      'display:inline-block;min-inline-size:1.25em;margin-inline-start:0.25em;border-radius:999px;text-align:center;font-size:0.7em;background:var(--war-color-primary,Highlight);color:var(--war-color-on-primary,HighlightText)';
    td.append(badge);
  });
}

function labelText(minutes: number, extra: ViewExtras | undefined): string {
  const o = extra?.options;
  const format = o?.slotLabelFormat ?? 'short';
  if (typeof format === 'function') return format(minutes);
  const at = new Date(2023, 0, 1, Math.floor(minutes / 60) % 24, minutes % 60);
  if (format === '24h') return formatTime(minutes);
  const hour12 = o?.hour12 ?? undefined;
  if (format === 'hour') {
    return new Intl.DateTimeFormat(extra?.locale, { hour: 'numeric', ...(hour12 === undefined ? {} : { hour12 }) }).format(at);
  }
  return new Intl.DateTimeFormat(extra?.locale, {
    hour: 'numeric',
    minute: '2-digit',
    ...(hour12 === undefined ? {} : { hour12 }),
  }).format(at);
}

function headerText(day: Date, extra: ViewExtras | undefined): string {
  const format = extra?.options.dayHeaderFormat ?? null;
  if (typeof format === 'function') return format(day);
  return new Intl.DateTimeFormat(extra?.locale, format ?? { weekday: 'short', day: 'numeric' }).format(day);
}

function applyContent(el: HTMLElement, content: string | Node | null | undefined): void {
  if (content === null || content === undefined) return;
  el.append(content);
}

function applyClasses(el: HTMLElement, names: string | string[] | null | undefined): void {
  if (!names) return;
  for (const name of Array.isArray(names) ? names : [names]) if (name) el.classList.add(name);
}

/** Slot cells whose `slotLaneDidMount` has been called and still owe a `WillUnmount`. */
const mounted = new WeakMap<HTMLElement, { context: SlotContext; element: HTMLElement; unmount: ExtraOptions['slotLaneWillUnmount'] }[]>();

/** Calls `slotLaneDidMount` for every lane of a freshly attached grid. */
export function mountSlotLanes(grid: HTMLElement, options: Pick<ExtraOptions, 'slotLaneDidMount' | 'slotLaneWillUnmount'>): void {
  if (!options.slotLaneDidMount && !options.slotLaneWillUnmount) return;
  const list: { context: SlotContext; element: HTMLElement; unmount: ExtraOptions['slotLaneWillUnmount'] }[] = [];
  grid.querySelectorAll<HTMLElement>('.war-calendar__slot').forEach((element) => {
    const context: SlotContext = {
      date: element.dataset.date ?? '',
      time: element.dataset.time ?? '',
      minutes: Number(element.dataset.minutes ?? 0),
      businessHours: element.dataset.nonbusiness === undefined,
    };
    list.push({ context, element, unmount: options.slotLaneWillUnmount });
    options.slotLaneDidMount?.(context, element);
  });
  mounted.set(grid, list);
}

/** Calls `slotLaneWillUnmount` for every lane of a grid that is about to be removed. */
export function unmountSlotLanes(grid: HTMLElement): void {
  const list = mounted.get(grid);
  if (!list) return;
  mounted.delete(grid);
  for (const item of list) item.unmount?.(item.context, item.element);
}

/** Week and day views: a header row of days above one row per time slot. */
export function buildTimeGrid(doc: Document, ctx: ViewContext): HTMLElement {
  const extra = ctx.extra;
  const o = extra?.options;
  const layout: DayLayout = o ? { dayCount: o.dayCount, hiddenDays: effectiveHiddenDays(o) } : NO_LAYOUT;
  const days = viewDays(ctx.date, ctx.view, layout);
  const { min, max } = o ? slotWindow(o, ctx.slotMinutes) : { min: 0, max: 1440 };
  const grid = doc.createElement('div');
  grid.className = 'war-calendar__grid war-calendar__timegrid';
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', ctx.title);
  grid.id = `${ctx.id}-grid`;
  const minWidth = o?.dayMinWidth ?? 0;
  const column = minWidth > 0 ? `minmax(${minWidth}px,1fr)` : 'minmax(0,1fr)';
  grid.style.cssText = `display:grid;grid-template-columns:4rem repeat(${days.length},${column})`;
  if (minWidth > 0) grid.style.setProperty('min-inline-size', `calc(4rem + ${days.length * minWidth}px)`);
  grid.dataset.slotMin = String(min);
  grid.dataset.slotMax = String(max);

  const header = doc.createElement('div');
  header.setAttribute('role', 'row');
  header.className = 'war-calendar__columns';
  header.style.cssText = 'display:contents';
  const corner = doc.createElement('div');
  corner.setAttribute('role', 'columnheader');
  styleColumnHead(corner);
  header.append(corner);
  const todayIso = isoDate(ctx.today);
  for (const day of days) {
    const cell = doc.createElement('div');
    cell.setAttribute('role', 'columnheader');
    cell.dataset.date = isoDate(day);
    const text = headerText(day, extra);
    if (o?.navLinks && extra?.onNavLink) {
      const link = doc.createElement('button');
      link.type = 'button';
      link.className = 'war-calendar__navlink';
      link.textContent = text;
      link.dataset.navDate = isoDate(day);
      link.style.cssText = 'font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline';
      const onNavLink = extra.onNavLink;
      link.addEventListener('click', () => onNavLink(day));
      cell.append(link);
    } else cell.textContent = text;
    if (isoDate(day) === todayIso) cell.setAttribute('aria-current', 'date');
    styleColumnHead(cell);
    header.append(cell);
  }
  grid.append(header);

  const interval = Math.max(o?.slotLabelInterval ?? 60, ctx.slotMinutes);
  const business = o ? businessActive(o) : false;
  const ranges = new Map<string, ReturnType<typeof businessRanges>>();
  for (let minutes = min; minutes < max; minutes += ctx.slotMinutes) {
    const row = doc.createElement('div');
    row.setAttribute('role', 'row');
    row.className = 'war-calendar__slot-row';
    row.dataset.time = formatTime(minutes);
    row.style.cssText = 'display:contents;break-inside:avoid';
    const label = doc.createElement('div');
    label.setAttribute('role', 'rowheader');
    label.className = 'war-calendar__slot-label';
    label.style.cssText = `block-size:${ctx.slotHeight}px;box-sizing:border-box;font-size:0.75em;padding-inline-end:0.25rem;text-align:end;position:sticky;inset-inline-start:0;z-index:1;background:var(--war-cal-body-bg,Canvas)`;
    const labelled = minutes % interval === 0;
    const labelContext: SlotContext = { date: '', time: formatTime(minutes), minutes, businessHours: true };
    if (labelled) {
      const custom = o?.slotLabelContent?.(labelContext);
      if (custom !== null && custom !== undefined) applyContent(label, custom);
      else label.textContent = labelText(minutes, extra);
    }
    applyClasses(label, o?.slotLabelClassNames?.(labelContext));
    row.append(label);
    for (const day of days) {
      const iso = isoDate(day);
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.className = 'war-calendar__slot';
      cell.dataset.date = iso;
      cell.dataset.time = formatTime(minutes);
      cell.dataset.minutes = String(minutes);
      const lineMix = labelled ? 15 : 7;
      cell.style.cssText = `block-size:${ctx.slotHeight}px;box-sizing:border-box;border-block-start:1px solid color-mix(in srgb, currentColor ${lineMix}%, transparent);border-inline-start:1px solid color-mix(in srgb, currentColor 15%, transparent)`;
      if (!labelled) cell.classList.add('war-calendar__slot--minor');
      let isBusiness = true;
      if (business && o) {
        let list = ranges.get(iso);
        if (!list) {
          list = businessRanges(o, iso);
          ranges.set(iso, list);
        }
        isBusiness = insideBusiness(list, minutes, minutes + ctx.slotMinutes);
        if (!isBusiness) {
          cell.dataset.nonbusiness = '';
          cell.classList.add(o.nonBusinessClassName);
          cell.style.setProperty('background', 'color-mix(in srgb, currentColor 8%, transparent)');
        }
      }
      const context: SlotContext = { date: iso, time: formatTime(minutes), minutes, businessHours: isBusiness };
      if (o) {
        applyClasses(cell, o.slotLaneClassNames?.(context));
        applyContent(cell, o.slotLaneContent?.(context));
      }
      row.append(cell);
    }
    grid.append(row);
  }
  if (ctx.eventView) {
    decorateTimeGrid({
      doc,
      grid,
      days,
      slotMinutes: ctx.slotMinutes,
      slotHeight: ctx.slotHeight,
      options: ctx.eventView,
      view: ctx.view === 'day' ? 'day' : 'week',
      minMinutes: min,
      maxMinutes: max,
    });
  }
  return grid;
}

export function buildView(doc: Document, ctx: ViewContext): HTMLElement {
  return isTimeGrid(ctx.view) ? buildTimeGrid(doc, ctx) : buildMonth(doc, ctx);
}
