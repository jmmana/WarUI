import { calendarAgendaGroups, calendarAgendaSummary } from './agenda.js';
import { calendarHeatmapAggregate, calendarHeatmapLevel, calendarHeatmapThresholds } from './heatmap.js';
import { calendarQuarterOf, calendarQuarterTitle, type CalendarFiscalOptions } from './periods.js';
import type { EventApi } from './events.js';

export type CalendarPeriodView = 'year' | 'quarter' | 'agenda';

export interface PeriodViewContext {
  view: CalendarPeriodView;
  date: Date;
  today: Date;
  events: readonly EventApi[];
  locale?: string | undefined;
  firstDay: number;
  fiscal: CalendarFiscalOptions;
  heatmap: boolean;
  agendaGroupBy: 'day' | 'week' | 'month';
  agendaDays: number;
  id: string;
}

const pad = (n: number, w = 2): string => String(n).padStart(w, '0');
export const calendarIsoDay = (d: Date): string => `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The `[start, end)` range of dates a period view shows. */
export function calendarPeriodRange(
  view: CalendarPeriodView,
  date: Date,
  fiscal: CalendarFiscalOptions = {},
  agendaDays = 30,
): { start: Date; end: Date } {
  if (view === 'year') return { start: new Date(date.getFullYear(), 0, 1), end: new Date(date.getFullYear() + 1, 0, 1) };
  if (view === 'quarter') {
    const q = calendarQuarterOf(date, fiscal);
    return { start: q.start, end: q.end };
  }
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + agendaDays) };
}

/** Moves a date by one step of a period view. */
export function calendarShiftPeriod(view: CalendarPeriodView, date: Date, delta: number, agendaDays = 30): Date {
  if (view === 'year') return new Date(date.getFullYear() + delta, date.getMonth(), 1);
  if (view === 'quarter') return new Date(date.getFullYear(), date.getMonth() + delta * 3, 1);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta * agendaDays);
}

export function calendarPeriodTitle(ctx: Pick<PeriodViewContext, 'view' | 'date' | 'locale' | 'fiscal' | 'agendaDays'>): string {
  if (ctx.view === 'year') return String(ctx.date.getFullYear());
  if (ctx.view === 'quarter') return calendarQuarterTitle(ctx.date, 'Q{q} {yyyy}', ctx.fiscal);
  const r = calendarPeriodRange('agenda', ctx.date, ctx.fiscal, ctx.agendaDays);
  const f = new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'medium' });
  return `${f.format(r.start)} - ${f.format(new Date(r.end.getTime() - 1))}`;
}

let levelCounts: ReadonlyMap<string, number> = new Map();

function miniMonth(doc: Document, ctx: PeriodViewContext, month: Date, levels: ReadonlyMap<string, number>): HTMLElement {
  const section = doc.createElement('section');
  section.className = 'war-calendar__mini';
  const caption = doc.createElement('h3');
  caption.className = 'war-calendar__mini-title';
  caption.textContent = new Intl.DateTimeFormat(ctx.locale, { month: 'long' }).format(month);
  const table = doc.createElement('table');
  table.className = 'war-calendar__mini-grid';
  table.setAttribute('role', 'grid');
  table.setAttribute('aria-label', new Intl.DateTimeFormat(ctx.locale, { month: 'long', year: 'numeric' }).format(month));
  const head = table.createTHead().insertRow();
  const weekday = new Intl.DateTimeFormat(ctx.locale, { weekday: 'narrow' });
  for (let i = 0; i < 7; i++) {
    const th = doc.createElement('th');
    th.scope = 'col';
    th.textContent = weekday.format(new Date(2023, 0, 1 + ((ctx.firstDay + i) % 7)));
    head.append(th);
  }
  const body = table.createTBody();
  const lead = (month.getDay() - ctx.firstDay + 7) % 7;
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const rows = Math.ceil((lead + last) / 7);
  const todayIso = calendarIsoDay(ctx.today);
  for (let r = 0; r < rows; r++) {
    const tr = body.insertRow();
    for (let c = 0; c < 7; c++) {
      const day = r * 7 + c - lead + 1;
      const td = tr.insertCell();
      if (day < 1 || day > last) {
        td.className = 'war-calendar__mini-blank';
        continue;
      }
      const date = new Date(month.getFullYear(), month.getMonth(), day);
      const iso = calendarIsoDay(date);
      td.className = 'war-calendar__mini-day war-cal-day';
      td.dataset.date = iso;
      td.setAttribute('role', 'gridcell');
      td.textContent = String(day);
      if (iso === todayIso) td.classList.add('war-cal-day--today');
      const level = levels.get(iso) ?? 0;
      const count = levelCounts.get(iso) ?? 0;
      if (count > 0) {
        td.dataset.count = String(count);
        td.setAttribute('aria-label', `${date.toDateString()}, ${count} ${count === 1 ? 'event' : 'events'}`);
      }
      if (ctx.heatmap) td.dataset.heat = String(level);
      td.tabIndex = day === 1 ? 0 : -1;
    }
  }
  section.append(caption, table);
  return section;
}

function buildMiniMonths(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const range = calendarPeriodRange(ctx.view, ctx.date, ctx.fiscal);
  const counts = calendarHeatmapAggregate(ctx.events);
  const max = Math.max(0, ...counts.values());
  const thresholds = calendarHeatmapThresholds(Math.max(max, 2));
  const levels = new Map<string, number>();
  levelCounts = counts;
  counts.forEach((v, k) => levels.set(k, calendarHeatmapLevel(v, thresholds)));
  const wrap = doc.createElement('div');
  wrap.className = `war-calendar__period war-calendar__period--${ctx.view}`;
  for (let m = range.start; m < range.end; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    wrap.append(miniMonth(doc, ctx, m, levels));
  }
  return wrap;
}

function buildAgenda(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const range = calendarPeriodRange('agenda', ctx.date, ctx.fiscal, ctx.agendaDays);
  const groups = calendarAgendaGroups(ctx.events, { range, groupBy: ctx.agendaGroupBy, firstDay: ctx.firstDay });
  const wrap = doc.createElement('div');
  wrap.className = 'war-calendar__period war-calendar__period--agenda';
  wrap.setAttribute('role', 'list');
  const heading = new Intl.DateTimeFormat(ctx.locale, ctx.agendaGroupBy === 'month' ? { month: 'long', year: 'numeric' } : { dateStyle: 'full' });
  const time = new Intl.DateTimeFormat(ctx.locale, { timeStyle: 'short' });
  if (groups.length === 0) {
    const empty = doc.createElement('p');
    empty.className = 'war-calendar__agenda-empty';
    empty.textContent = 'No events';
    wrap.append(empty);
  }
  for (const g of groups) {
    const section = doc.createElement('section');
    section.className = 'war-calendar__agenda-group';
    section.setAttribute('role', 'listitem');
    section.dataset.date = calendarIsoDay(g.start);
    const h = doc.createElement('h3');
    h.textContent = heading.format(g.start);
    const summary = calendarAgendaSummary(g);
    const count = doc.createElement('span');
    count.className = 'war-calendar__agenda-count';
    count.textContent = ` (${summary.count})`;
    h.append(count);
    const list = doc.createElement('ul');
    for (const e of g.events) {
      const li = doc.createElement('li');
      li.className = 'war-calendar__agenda-event';
      li.dataset.eventId = e.id ?? '';
      li.textContent = `${e.allDay ? 'All day' : time.format(e.start)} ${e.title ?? ''}`.trim();
      list.append(li);
    }
    section.append(h, list);
    wrap.append(section);
  }
  return wrap;
}

/** Builds the year, quarter or agenda body. */
export function buildPeriodView(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const el = ctx.view === 'agenda' ? buildAgenda(doc, ctx) : buildMiniMonths(doc, ctx);
  el.id = `${ctx.id}-period`;
  return el;
}
