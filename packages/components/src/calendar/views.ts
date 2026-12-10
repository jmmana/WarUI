import { addUnits, monthGrid, wallParts } from '@warlockcode/warui-core';
import {
  columnDays,
  rowWeekNumber,
  type DayHeaderFormat,
  type WeekNumberSettings,
} from './month.js';
import { formatTime, slotCount } from './time-grid.js';
import { decorateMonth, decorateTimeGrid, type EventViewOptions } from './event-render.js';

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
  /** Month view settings; defaults match the plain Sunday-first grid. */
  readonly month?: MonthContext;
}

export interface MonthContext {
  readonly firstDay: number;
  readonly locale: string | undefined;
  readonly headerFormat: DayHeaderFormat;
  readonly showAdjacent: boolean;
  readonly dimmed: boolean;
  readonly weekendDays: readonly number[];
  readonly highlightPast: boolean;
  readonly weekNumbers: WeekNumberSettings | null;
  readonly hidden: readonly number[];
  /** ISO date of the cell that holds the roving tabindex. */
  readonly focusIso: string | null;
}

const DEFAULT_MONTH: MonthContext = {
  firstDay: 0,
  locale: undefined,
  headerFormat: 'short',
  showAdjacent: true,
  dimmed: true,
  weekendDays: [0, 6],
  highlightPast: false,
  weekNumbers: null,
  hidden: [],
  focusIso: null,
};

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
export function shiftDate(date: Date, view: CalendarView, delta: number): Date {
  const unit = view === 'month' ? 'month' : view === 'week' ? 'week' : 'day';
  return fromWall(addUnits(toWall(date), delta, unit));
}

/** Days shown by a view (weeks start on Sunday). */
export function viewDays(date: Date, view: CalendarView): Date[] {
  if (view === 'day') return [fromWall(toWall(date))];
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay());
  return Array.from(
    { length: 7 },
    (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
  );
}

export function viewTitle(
  view: CalendarView,
  date: Date,
  locale?: string,
): string {
  if (view === 'month') {
    return new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
    }).format(date);
  }
  if (view === 'day') {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date);
  }
  const days = viewDays(date, 'week');
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).formatRange(
    days[0] as Date,
    days[6] as Date,
  );
}

const COLUMN_HEAD =
  'position:static;z-index:2;background:var(--war-cal-header-bg,Canvas);color:inherit;text-align:center;font-weight:normal';

function styleColumnHead(cell: HTMLElement): void {
  cell.dataset.colhead = '';
  cell.style.cssText = COLUMN_HEAD;
}

/** Visible range of the month grid: first cell and the day after the last (exclusive). */
export function monthRange(
  date: Date,
  month: MonthContext,
  fixedWeeks = false,
): { start: Date; end: Date } {
  const weeks = monthGrid(date.getFullYear(), date.getMonth() + 1, {
    weekStartsOn: month.firstDay,
    fixedWeeks,
  });
  const first = weeks[0]?.[0];
  const last = weeks[weeks.length - 1]?.[6];
  if (!first || !last) return { start: new Date(date), end: new Date(date) };
  return {
    start: new Date(first.year, first.month - 1, first.day),
    end: new Date(last.year, last.month - 1, last.day + 1),
  };
}

const VISUALLY_HIDDEN = {
  position: 'absolute',
  'inline-size': '1px',
  'block-size': '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  'white-space': 'nowrap',
};

export function buildMonth(doc: Document, ctx: ViewContext): HTMLElement {
  const m = ctx.month ?? DEFAULT_MONTH;
  const year = ctx.date.getFullYear();
  const month = ctx.date.getMonth();
  const days = columnDays(m.firstDay, m.hidden);
  const weeks = monthGrid(year, month + 1, {
    weekStartsOn: m.firstDay,
    fixedWeeks: ctx.fixedWeeks,
  });
  const table = doc.createElement('table');
  table.className = 'war-calendar__grid';
  table.setAttribute('role', 'grid');
  table.setAttribute('aria-label', ctx.title);
  table.setAttribute('aria-rowcount', String(weeks.length + 1));
  table.setAttribute(
    'aria-colcount',
    String(days.length + (m.weekNumbers ? 1 : 0)),
  );
  table.id = `${ctx.id}-grid`;
  table.style.cssText = 'inline-size:100%;border-collapse:separate;border-spacing:0';

  const format = (weekday: 'narrow' | 'short' | 'long') =>
    new Intl.DateTimeFormat(m.locale, { weekday });
  const label = format(m.headerFormat);
  const long = format('long');
  const headRow = table.createTHead().insertRow();
  if (m.weekNumbers) {
    const th = doc.createElement('th');
    th.scope = 'col';
    th.className = 'war-calendar__weeknumber-head';
    const hidden = doc.createElement('span');
    hidden.textContent = 'Week';
    for (const [k, v] of Object.entries(VISUALLY_HIDDEN))
      hidden.style.setProperty(k, v);
    th.append(hidden);
    styleColumnHead(th);
    headRow.append(th);
  }
  for (const weekday of days) {
    const day = new Date(2023, 0, 1 + weekday); // 2023-01-01 is a Sunday
    const th = doc.createElement('th');
    th.scope = 'col';
    th.dataset.weekday = String(weekday);
    th.textContent = label.format(day);
    th.setAttribute('aria-label', long.format(day));
    styleColumnHead(th);
    headRow.append(th);
  }

  const todayIso = isoDate(ctx.today);
  const full = new Intl.DateTimeFormat(m.locale, { dateStyle: 'full' });
  const tbody = table.createTBody();
  const firstOfMonth = isoDate(new Date(year, month, 1));
  const focusIso =
    m.focusIso && m.focusIso.slice(0, 7) === firstOfMonth.slice(0, 7)
      ? m.focusIso
      : null;
  for (const week of weeks) {
    const row = tbody.insertRow();
    row.style.setProperty('break-inside', 'avoid');
    if (m.weekNumbers) {
      const first = week[0];
      const th = doc.createElement('th');
      th.scope = 'row';
      th.className = 'war-calendar__weeknumber';
      if (first) {
        const text = rowWeekNumber(
          new Date(first.year, first.month - 1, first.day),
          m.weekNumbers,
        );
        th.textContent = text;
        th.setAttribute(
          'aria-label',
          `Week ${text.replace(m.weekNumbers.prefix, '')}`,
        );
      }
      row.append(th);
    }
    for (const cell of week) {
      const date = new Date(cell.year, cell.month - 1, cell.day);
      const weekday = date.getDay();
      if (m.hidden.includes(weekday)) continue;
      const iso = `${pad(cell.year, 4)}-${pad(cell.month, 2)}-${pad(cell.day, 2)}`;
      const td = doc.createElement('td');
      td.className = 'war-calendar__day war-cal-day';
      if (cell.outside) {
        td.classList.add(
          'war-calendar__day--outside',
          'war-cal-day--other-month',
        );
        if (m.dimmed) {
          td.classList.add('war-cal-day--dimmed');
          td.style.setProperty(
            'opacity',
            'var(--war-cal-other-month-opacity, 0.6)',
          );
        }
        if (!m.showAdjacent) {
          td.setAttribute('role', 'presentation');
          td.setAttribute('aria-hidden', 'true');
          td.classList.add('war-cal-day--hidden');
          row.append(td);
          continue;
        }
      }
      td.setAttribute('role', 'gridcell');
      td.dataset.date = iso;
      td.textContent = String(cell.day);
      td.setAttribute('aria-label', full.format(date));
      td.tabIndex =
        iso ===
        (focusIso ??
          (todayIso.slice(0, 7) === iso.slice(0, 7) ? todayIso : firstOfMonth))
          ? 0
          : -1;
      if (m.weekendDays.includes(weekday))
        td.classList.add('war-cal-day--weekend');
      if (m.highlightPast && iso < todayIso)
        td.classList.add('war-cal-day--past');
      if (iso === todayIso) {
        td.classList.add('war-cal-day--today');
        td.setAttribute('aria-current', 'date');
        td.style.setProperty('font-weight', 'bold');
        td.style.setProperty(
          'outline',
          '2px solid var(--war-cal-today-ring, currentColor)',
        );
        td.style.setProperty('outline-offset', '-2px');
      }
      row.append(td);
    }
  }
  if (!table.querySelector('[tabindex="0"]')) {
    table
      .querySelector<HTMLElement>('td[data-date]')
      ?.setAttribute('tabindex', '0');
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
  return table;
}

/** Week and day views: a header row of days above one row per time slot. */
export function buildTimeGrid(doc: Document, ctx: ViewContext): HTMLElement {
  const days = viewDays(ctx.date, ctx.view);
  const grid = doc.createElement('div');
  grid.className = 'war-calendar__grid war-calendar__timegrid';
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', ctx.title);
  grid.id = `${ctx.id}-grid`;
  grid.style.cssText = `display:grid;grid-template-columns:4rem repeat(${days.length},minmax(0,1fr))`;

  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric' });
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
    cell.textContent = weekday.format(day);
    if (isoDate(day) === todayIso) cell.setAttribute('aria-current', 'date');
    styleColumnHead(cell);
    header.append(cell);
  }
  grid.append(header);

  const hour = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  const slots = slotCount(ctx.slotMinutes);
  for (let i = 0; i < slots; i += 1) {
    const minutes = i * ctx.slotMinutes;
    const row = doc.createElement('div');
    row.setAttribute('role', 'row');
    row.className = 'war-calendar__slot-row';
    row.dataset.time = formatTime(minutes);
    row.style.cssText = 'display:contents;break-inside:avoid';
    const label = doc.createElement('div');
    label.setAttribute('role', 'rowheader');
    label.className = 'war-calendar__slot-label';
    label.style.cssText = `block-size:${ctx.slotHeight}px;box-sizing:border-box;font-size:0.75em;padding-inline-end:0.25rem;text-align:end`;
    if (minutes % 60 === 0) {
      label.textContent = hour.format(new Date(2023, 0, 1, minutes / 60));
    }
    row.append(label);
    for (const day of days) {
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.className = 'war-calendar__slot';
      cell.dataset.date = isoDate(day);
      cell.dataset.time = formatTime(minutes);
      cell.style.cssText = `block-size:${ctx.slotHeight}px;box-sizing:border-box;border-block-start:1px solid color-mix(in srgb, currentColor 15%, transparent);border-inline-start:1px solid color-mix(in srgb, currentColor 15%, transparent)`;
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
    });
  }
  return grid;
}

export function buildView(doc: Document, ctx: ViewContext): HTMLElement {
  return isTimeGrid(ctx.view) ? buildTimeGrid(doc, ctx) : buildMonth(doc, ctx);
}
