import { calendarAgendaGroups, calendarAgendaSummary } from './agenda.js';
import { calendarHeatmapAggregate, calendarHeatmapLevel, calendarHeatmapThresholds } from './heatmap.js';
import { calendarQuarterOf, calendarQuarterTitle, type CalendarFiscalOptions } from './periods.js';
import {
  calendarEventsByResource,
  calendarFilterResources,
  calendarGroupResources,
  calendarResourceRows,
  calendarSortResources,
  calendarStackLanes,
  calendarUtilisation,
  calendarVisibleWindow,
  calendarTimelineTiers,
  calendarColumnGroups,
  type CalendarResource,
} from './resources.js';
import { calendarHeatmapGrid } from './view-config.js';
import type { EventApi } from './events.js';

export type CalendarPeriodView = 'year' | 'quarter' | 'agenda' | 'multimonth' | 'resources' | 'picker' | 'heatmap' | 'multiweek';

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
  /** Mini-month columns for year, quarter and multi-month views; `null` lets the container decide. */
  columns?: number | null;
  /** Number of months of the multi-month view. */
  months?: number;
  weekNumbers?: boolean;
  /** `false` hides Saturday and Sunday columns in the multi-week view. */
  weekends?: boolean;
  adjacentDays?: boolean;
  fixedRows?: boolean;
  emptyContent?: string | null;
  eventContent?: ((event: EventApi) => string | Node) | null;
  groupContent?: ((group: { start: Date; count: number }) => string | Node) | null;
  /** Agenda rows that open an inline detail panel. */
  expandable?: 'none' | 'single' | 'multiple';
  expanded?: ReadonlySet<string>;
  selected?: ReadonlySet<string>;
  markToday?: boolean;
  stickyHeaders?: boolean;
  resources?: readonly CalendarResource[];
  resourceFilter?: string;
  resourceGroupBy?: boolean;
  virtual?: { scrollTop: number; height: number; rowHeight: number; overscan?: number } | null;
  layout?: 'timeline' | 'columns';
  collapsed?: ReadonlySet<string>;
  miniDayContent?: ((ctx: { date: string; count: number }) => string | Node | null) | null;
  miniHeaderContent?: ((ctx: { month: number; year: number; title: string }) => string | Node | null) | null;
  layout2?: 'grid' | 'strip';
  detailLoader?: ((event: EventApi) => string | Promise<string>) | null;
  details?: ReadonlyMap<string, string>;
  agendaState?: 'ready' | 'loading' | 'error';
  rowLimit?: number | null;
  direction?: 'auto' | 'ltr' | 'rtl';
  resourceSort?: boolean;
  paneWidth?: number;
  labelContent?: ((r: CalendarResource) => string | Node) | null;
  resourceColumns?: readonly { key: string; title: string }[];
  zoom?: 'day' | 'week' | 'month';
  backgroundEvents?: boolean;
  columnMode?: 'date-first' | 'resource-first';
  columnDays?: number;
  picker?: {
    selected: ReadonlySet<string>;
    preview: ReadonlySet<string>;
    blocked: (date: Date) => boolean;
  };
  hour12?: boolean | null;
}

/** ISO 8601 week number of a date. */
export function calendarIsoWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dow = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dow);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - yearStart) / 86_400_000 + 1) / 7);
}

const pad = (n: number, w = 2): string => String(n).padStart(w, '0');
export const calendarIsoDay = (d: Date): string => `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The `[start, end)` range of dates a period view shows. */
export function calendarPeriodRange(
  view: CalendarPeriodView,
  date: Date,
  fiscal: CalendarFiscalOptions = {},
  agendaDays = 30,
  months = 3,
  firstDay = 0,
): { start: Date; end: Date } {
  if (view === 'multiweek') {
    const n = Math.max(1, Math.trunc(months));
    const lead = (date.getDay() - firstDay + 7) % 7;
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - lead);
    return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7 * n) };
  }
  if (view === 'resources') {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1) };
  }
  if (view === 'multimonth' || view === 'picker') {
    const n = Math.max(1, Math.trunc(months));
    return { start: new Date(date.getFullYear(), date.getMonth(), 1), end: new Date(date.getFullYear(), date.getMonth() + n, 1) };
  }
  if (view === 'year' || view === 'heatmap') return { start: new Date(date.getFullYear(), 0, 1), end: new Date(date.getFullYear() + 1, 0, 1) };
  if (view === 'quarter') {
    const q = calendarQuarterOf(date, fiscal);
    return { start: q.start, end: q.end };
  }
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + agendaDays) };
}

/** Moves a date by one step of a period view. */
export function calendarShiftPeriod(view: CalendarPeriodView, date: Date, delta: number, agendaDays = 30, months = 3): Date {
  if (view === 'multiweek') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta * 7 * Math.max(1, Math.trunc(months)));
  if (view === 'multimonth' || view === 'picker') return new Date(date.getFullYear(), date.getMonth() + delta * Math.max(1, Math.trunc(months)), 1);
  if (view === 'year' || view === 'heatmap') return new Date(date.getFullYear() + delta, date.getMonth(), 1);
  if (view === 'resources') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
  if (view === 'quarter') return new Date(date.getFullYear(), date.getMonth() + delta * 3, 1);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta * agendaDays);
}

export function calendarPeriodTitle(ctx: Pick<PeriodViewContext, 'view' | 'date' | 'locale' | 'fiscal' | 'agendaDays' | 'months'> & { firstDay?: number }): string {
  if (ctx.view === 'multiweek') {
    const r = calendarPeriodRange('multiweek', ctx.date, ctx.fiscal, ctx.agendaDays, ctx.months, ctx.firstDay ?? 0);
    const f = new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'medium' });
    return `${f.format(r.start)} - ${f.format(new Date(r.end.getFullYear(), r.end.getMonth(), r.end.getDate() - 1))}`;
  }
  if (ctx.view === 'resources') return new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'full' }).format(ctx.date);
  if (ctx.view === 'multimonth' || ctx.view === 'picker') {
    const r = calendarPeriodRange('multimonth', ctx.date, ctx.fiscal, ctx.agendaDays, ctx.months);
    const f = new Intl.DateTimeFormat(ctx.locale, { month: 'short', year: 'numeric' });
    return `${f.format(r.start)} - ${f.format(new Date(r.end.getFullYear(), r.end.getMonth() - 1, 1))}`;
  }
  if (ctx.view === 'year' || ctx.view === 'heatmap') return String(ctx.date.getFullYear());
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
  const monthTitle = new Intl.DateTimeFormat(ctx.locale, { month: 'long' }).format(month);
  const customHeader = ctx.miniHeaderContent?.({ month: month.getMonth(), year: month.getFullYear(), title: monthTitle });
  if (customHeader !== null && customHeader !== undefined) setContent(caption, customHeader);
  else caption.textContent = monthTitle;
  const table = doc.createElement('table');
  table.className = 'war-calendar__mini-grid';
  table.setAttribute('role', 'grid');
  table.setAttribute('aria-label', new Intl.DateTimeFormat(ctx.locale, { month: 'long', year: 'numeric' }).format(month));
  const head = table.createTHead().insertRow();
  if (ctx.weekNumbers) {
    const blank = doc.createElement('th');
    blank.className = 'war-calendar__mini-weeknumber-head';
    blank.setAttribute('aria-label', 'Week');
    head.append(blank);
  }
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
  const rows = ctx.fixedRows ? 6 : Math.ceil((lead + last) / 7);
  const todayIso = calendarIsoDay(ctx.today);
  for (let r = 0; r < rows; r++) {
    const tr = body.insertRow();
    if (ctx.weekNumbers) {
      const th = doc.createElement('th');
      th.scope = 'row';
      th.className = 'war-calendar__mini-weeknumber';
      th.tabIndex = -1;
      th.textContent = String(calendarIsoWeek(new Date(month.getFullYear(), month.getMonth(), r * 7 - lead + 1 + ((4 - ctx.firstDay + 7) % 7))));
      tr.append(th);
    }
    for (let c = 0; c < 7; c++) {
      const day = r * 7 + c - lead + 1;
      const td = tr.insertCell();
      const date = new Date(month.getFullYear(), month.getMonth(), day);
      if (day < 1 || day > last) {
        td.className = 'war-calendar__mini-blank';
        if (ctx.adjacentDays) {
          td.classList.add('war-cal-day--other-month');
          td.textContent = String(date.getDate());
        }
        continue;
      }
      const iso = calendarIsoDay(date);
      td.className = 'war-calendar__mini-day war-cal-day';
      td.dataset.date = iso;
      td.setAttribute('role', 'gridcell');
      td.textContent = String(day);
      const customDay = ctx.miniDayContent?.({ date: iso, count: levelCounts.get(iso) ?? 0 });
      if (customDay !== null && customDay !== undefined) setContent(td, customDay);
      if (iso === todayIso) td.classList.add('war-cal-day--today');
      const level = levels.get(iso) ?? 0;
      const count = levelCounts.get(iso) ?? 0;
      if (count > 0) {
        td.dataset.count = String(count);
        td.setAttribute('aria-label', `${date.toDateString()}, ${count} ${count === 1 ? 'event' : 'events'}`);
      }
      if (ctx.heatmap) td.dataset.heat = String(level);
      td.tabIndex = day === 1 ? 0 : -1;
      if (ctx.picker) {
        td.dataset.pickable = '';
        if (ctx.picker.blocked(date)) {
          td.dataset.disabled = '';
          td.setAttribute('aria-disabled', 'true');
        }
        if (ctx.picker.selected.has(iso)) {
          td.dataset.picked = '';
          td.setAttribute('aria-current', 'true');
        } else if (ctx.picker.preview.has(iso)) td.dataset.preview = '';
      }
    }
  }
  section.append(caption, table);
  return section;
}

function buildHeatmap(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const grid = calendarHeatmapGrid(ctx.date.getFullYear(), ctx.firstDay);
  const counts = calendarHeatmapAggregate(ctx.events);
  const thresholds = calendarHeatmapThresholds(Math.max(2, ...counts.values()));
  const wrap = doc.createElement('div');
  wrap.className = 'war-calendar__period war-calendar__period--heatmap';
  wrap.setAttribute('role', 'grid');
  wrap.dataset.weeks = String(grid.weeks);
  const labels = doc.createElement('div');
  labels.className = 'war-calendar__heat-months';
  for (const l of grid.monthLabels) {
    const s = doc.createElement('span');
    s.dataset.week = String(l.week);
    s.textContent = new Intl.DateTimeFormat(ctx.locale, { month: 'short' }).format(new Date(ctx.date.getFullYear(), l.month, 1));
    labels.append(s);
  }
  wrap.append(labels);
  for (const c of grid.cells) {
    const cell = doc.createElement('div');
    cell.className = 'war-calendar__heat-cell';
    cell.setAttribute('role', 'gridcell');
    cell.dataset.date = c.date;
    cell.dataset.week = String(c.week);
    cell.dataset.weekday = String(c.weekday);
    const n = counts.get(c.date) ?? 0;
    cell.dataset.heat = String(calendarHeatmapLevel(n, thresholds));
    if (n > 0) {
      cell.dataset.count = String(n);
      cell.setAttribute('aria-label', `${c.date}, ${n} ${n === 1 ? 'event' : 'events'}`);
    }
    wrap.append(cell);
  }
  return wrap;
}

function buildMiniMonths(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const range = calendarPeriodRange(ctx.view, ctx.date, ctx.fiscal, ctx.agendaDays, ctx.months);
  const counts = calendarHeatmapAggregate(ctx.events);
  const max = Math.max(0, ...counts.values());
  const thresholds = calendarHeatmapThresholds(Math.max(max, 2));
  const levels = new Map<string, number>();
  levelCounts = counts;
  counts.forEach((v, k) => levels.set(k, calendarHeatmapLevel(v, thresholds)));
  const wrap = doc.createElement('div');
  wrap.className = `war-calendar__period war-calendar__period--${ctx.view}`;
  if (ctx.layout2 === 'strip') {
    wrap.dataset.layout = 'strip';
    wrap.style.setProperty('display', 'flex');
    wrap.style.setProperty('overflow-x', 'auto');
    wrap.style.setProperty('scroll-snap-type', 'x mandatory');
  } else wrap.style.setProperty('display', 'grid');
  wrap.style.setProperty(
    'grid-template-columns',
    ctx.layout2 === 'strip' ? 'none' : ctx.columns ? `repeat(${ctx.columns}, minmax(0, 1fr))` : 'repeat(auto-fit, minmax(14rem, 1fr))',
  );
  for (let m = range.start; m < range.end; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    wrap.append(miniMonth(doc, ctx, m, levels));
  }
  return wrap;
}

function setContent(el: HTMLElement, value: string | Node): void {
  if (typeof value === 'string') el.textContent = value;
  else el.replaceChildren(value);
}

function buildAgenda(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const range = calendarPeriodRange('agenda', ctx.date, ctx.fiscal, ctx.agendaDays);
  const groups = calendarAgendaGroups(ctx.events, { range, groupBy: ctx.agendaGroupBy, firstDay: ctx.firstDay });
  const wrap = doc.createElement('div');
  wrap.className = 'war-calendar__period war-calendar__period--agenda';
  wrap.setAttribute('role', 'list');
  if (ctx.direction && ctx.direction !== 'auto') wrap.dir = ctx.direction;
  wrap.dataset.state = ctx.agendaState ?? 'ready';
  if (ctx.agendaState === 'loading' || ctx.agendaState === 'error') {
    wrap.setAttribute('aria-busy', String(ctx.agendaState === 'loading'));
    const msg = doc.createElement('p');
    msg.className = `war-calendar__agenda-${ctx.agendaState}`;
    msg.textContent = ctx.agendaState === 'loading' ? 'Loading' : 'Could not load events';
    wrap.append(msg);
    if (ctx.agendaState === 'error') {
      const retry = doc.createElement('button');
      retry.type = 'button';
      retry.className = 'war-calendar__agenda-retry';
      retry.textContent = 'Retry';
      wrap.append(retry);
    }
    return wrap;
  }
  let remaining = ctx.rowLimit ?? Infinity;
  let hidden = 0;
  const heading = new Intl.DateTimeFormat(ctx.locale, ctx.agendaGroupBy === 'month' ? { month: 'long', year: 'numeric' } : { dateStyle: 'full' });
  const time = new Intl.DateTimeFormat(ctx.locale, { timeStyle: 'short', ...(ctx.hour12 === null || ctx.hour12 === undefined ? {} : { hour12: ctx.hour12 }) });
  if (groups.length === 0) {
    const empty = doc.createElement('p');
    empty.className = 'war-calendar__agenda-empty';
    empty.textContent = ctx.emptyContent ?? 'No events';
    wrap.append(empty);
  }
  let focusable = true;
  for (const g of groups) {
    const section = doc.createElement('section');
    section.className = 'war-calendar__agenda-group';
    section.setAttribute('role', 'listitem');
    section.dataset.date = calendarIsoDay(g.start);
    const h = doc.createElement('h3');
    h.className = 'war-calendar__agenda-heading';
    if (ctx.stickyHeaders) {
      h.dataset.sticky = '';
      h.style.setProperty('position', 'sticky');
      h.style.setProperty('inset-block-start', '0');
      h.style.setProperty('background', 'var(--war-cal-body-bg, Canvas)');
      h.style.setProperty('z-index', '1');
    }
    if (ctx.groupContent) setContent(h, ctx.groupContent({ start: g.start, count: g.events.length }));
    else {
      h.textContent = heading.format(g.start);
      const count = doc.createElement('span');
      count.className = 'war-calendar__agenda-count';
      count.textContent = ` (${calendarAgendaSummary(g).count})`;
      h.append(count);
    }
    if (ctx.markToday && g.start <= ctx.today && ctx.today < g.end) {
      section.dataset.today = '';
    }
    const list = doc.createElement('ul');
    let nowPlaced = !(ctx.markToday && 'today' in section.dataset);
    for (const e of g.events) {
      if (remaining <= 0) {
        hidden += 1;
        continue;
      }
      remaining -= 1;
      if (!nowPlaced && e.start > ctx.today) {
        const now = doc.createElement('li');
        now.className = 'war-calendar__agenda-now';
        now.setAttribute('role', 'separator');
        now.textContent = 'Now';
        list.append(now);
        nowPlaced = true;
      }
      const li = doc.createElement('li');
      li.className = 'war-calendar__agenda-event';
      li.dataset.eventId = e.id ?? '';
      li.tabIndex = focusable ? 0 : -1;
      focusable = false;
      if (ctx.selected?.has(e.id ?? '')) {
        li.dataset.picked = '';
        li.setAttribute('aria-current', 'true');
      }
      if (ctx.markToday && e.start < ctx.today) li.dataset.past = '';
      const api = ctx.events.find((x) => x.id === e.id);
      const custom = ctx.eventContent && api ? ctx.eventContent(api) : null;
      const row = doc.createElement('div');
      row.className = 'war-calendar__agenda-row';
      if (custom !== null) setContent(row, custom);
      else row.textContent = `${e.allDay ? 'All day' : time.format(e.start)} ${e.title ?? ''}`.trim();
      li.append(row);
      if (ctx.expandable && ctx.expandable !== 'none') {
        const open = ctx.expanded?.has(e.id ?? '') ?? false;
        li.setAttribute('aria-expanded', String(open));
        if (open) {
          const detail = doc.createElement('div');
          detail.className = 'war-calendar__agenda-detail';
          const loaded = ctx.details?.get(e.id ?? '');
          if (ctx.detailLoader && loaded === undefined) {
            detail.dataset.loading = '';
            detail.textContent = 'Loading';
          } else detail.textContent = loaded ?? `${e.start.toLocaleString(ctx.locale)}${e.end ? ` - ${e.end.toLocaleString(ctx.locale)}` : ''}`;
          li.append(detail);
        }
      }
      list.append(li);
    }
    section.append(h, list);
    wrap.append(section);
  }
  if (hidden > 0) {
    const more = doc.createElement('button');
    more.type = 'button';
    more.className = 'war-calendar__agenda-more';
    more.dataset.hidden = String(hidden);
    more.textContent = `Show more (${hidden})`;
    wrap.append(more);
  }
  return wrap;
}

function buildResources(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const wrap = doc.createElement('div');
  wrap.className = 'war-calendar__period war-calendar__period--resources';
  wrap.setAttribute('role', 'treegrid');
  const base = ctx.resourceSort ? calendarSortResources(ctx.resources ?? [], undefined, ctx.locale) : [...(ctx.resources ?? [])];
  const filtered = calendarFilterResources(base, ctx.resourceFilter ?? '');
  wrap.dataset.pane = String(ctx.paneWidth ?? 240);
  wrap.style.setProperty('--war-cal-pane', `${ctx.paneWidth ?? 240}px`);
  wrap.dataset.zoom = ctx.zoom ?? 'day';
  const head = doc.createElement('div');
  head.className = 'war-calendar__resource-tiers';
  head.setAttribute('role', 'row');
  head.style.setProperty('position', 'sticky');
  head.style.setProperty('inset-block-start', '0');
  const dayStart = new Date(ctx.date.getFullYear(), ctx.date.getMonth(), ctx.date.getDate());
  const tierRange = { start: dayStart, end: new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate() + (ctx.zoom === 'month' ? 90 : ctx.zoom === 'week' ? 7 : 1)) };
  for (const tier of calendarTimelineTiers(tierRange, ctx.zoom ?? 'day', ctx.locale)) {
    const t = doc.createElement('div');
    t.className = `war-calendar__tier war-calendar__tier--${tier.unit}`;
    t.textContent = tier.cells.map((c) => c.label).join(' | ');
    t.dataset.cells = String(tier.cells.length);
    head.append(t);
  }
  if ((ctx.columnDays ?? 1) > 1) {
    const ds = Array.from({ length: ctx.columnDays ?? 1 }, (_, i) => calendarIsoDay(new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate() + i)));
    const cols = calendarColumnGroups(ds, filtered.map((r) => r.id), ctx.columnMode ?? 'date-first');
    const strip = doc.createElement('div');
    strip.className = 'war-calendar__resource-columns';
    strip.dataset.mode = ctx.columnMode ?? 'date-first';
    for (const c of cols) {
      const cell = doc.createElement('span');
      cell.dataset.date = c.date;
      cell.dataset.resourceId = c.resourceId;
      cell.textContent = `${c.date} ${c.resourceId}`;
      strip.append(cell);
    }
    head.append(strip);
  }
  wrap.append(head);
  const byRes = calendarEventsByResource(
    ctx.events.map((e) => ({ id: e.id, start: e.start, end: e.renderEnd, resourceIds: e.resourceIds })),
  );
  const day = { start: new Date(ctx.date.getFullYear(), ctx.date.getMonth(), ctx.date.getDate()), end: new Date(ctx.date.getFullYear(), ctx.date.getMonth(), ctx.date.getDate() + 1) };
  const time = new Intl.DateTimeFormat(ctx.locale, { timeStyle: 'short' });
  if (ctx.layout === 'columns') wrap.dataset.layout = 'columns';
  const groups = ctx.resourceGroupBy ? calendarGroupResources(filtered) : [{ key: '', resources: filtered }];
  for (const g of groups) {
    if (g.key) {
      const gh = doc.createElement('div');
      gh.className = 'war-calendar__resource-group';
      gh.setAttribute('role', 'row');
      gh.textContent = g.key;
      wrap.append(gh);
    }
    let rowList = calendarResourceRows(g.resources, ctx.collapsed);
    if (ctx.virtual) {
      const w = calendarVisibleWindow(ctx.virtual.scrollTop, ctx.virtual.height, ctx.virtual.rowHeight, rowList.length, ctx.virtual.overscan ?? 3);
      wrap.dataset.total = String(rowList.length);
      wrap.dataset.offset = String(w.offset);
      rowList = rowList.slice(w.start, w.end);
    }
    let first = true;
    for (const row of rowList) {
      const r = row.resource;
      const el = doc.createElement('div');
      el.className = 'war-calendar__resource-row';
      el.setAttribute('role', 'row');
      el.setAttribute('aria-level', String(row.depth + 1));
      if (row.hasChildren) el.setAttribute('aria-expanded', String(row.expanded));
      el.dataset.resourceId = r.id;
      el.tabIndex = first ? 0 : -1;
      first = false;
      el.dataset.depth = String(row.depth);
      const label = doc.createElement('div');
      label.className = 'war-calendar__resource-label';
      label.setAttribute('role', 'rowheader');
      if (ctx.labelContent) setContent(label, ctx.labelContent(r));
      else label.textContent = r.title;
      if (r.hours) el.dataset.hours = r.hours;
      const events = (byRes.get(r.id) ?? []).filter((e) => e.start < day.end && e.end > day.start);
      const { lanes, count } = calendarStackLanes(events);
      el.dataset.lanes = String(count);
      const lane = doc.createElement('div');
      lane.className = 'war-calendar__resource-lane';
      for (const e of events) {
        const api = ctx.events.find((x) => x.id === e.id);
        const chip = doc.createElement('div');
        chip.className = 'war-calendar__resource-event';
        if (api?.extendedProps.display === 'background') {
          if (!ctx.backgroundEvents) continue;
          chip.classList.add('war-calendar__resource-blocked');
          chip.dataset.blocked = '';
        }
        chip.dataset.eventId = e.id;
        chip.dataset.lane = String(lanes.get(e.id) ?? 0);
        chip.textContent = `${time.format(e.start)} ${api?.title ?? ''}`.trim();
        lane.append(chip);
      }
      if (r.capacityMinutes !== undefined) {
        const u = calendarUtilisation(events, day, r.capacityMinutes);
        el.dataset.utilisation = u.ratio.toFixed(2);
        if (u.overbooked) el.dataset.overbooked = '';
      }
      el.append(label);
      for (const col of ctx.resourceColumns ?? []) {
        const cell = doc.createElement('div');
        cell.className = 'war-calendar__resource-col';
        cell.setAttribute('role', 'gridcell');
        cell.dataset.key = col.key;
        const raw = r.extendedProps?.[col.key];
        cell.textContent = typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean' ? String(raw) : '';
        el.append(cell);
      }
      el.append(lane);
      wrap.append(el);
    }
  }
  return wrap;
}

/** Builds the year, quarter or agenda body. */
/** N week rows of day cells aligned to the first weekday (CALE-A04-F11). */
function buildMultiWeek(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const weeks = Math.max(1, Math.trunc(ctx.months ?? 2));
  const range = calendarPeriodRange('multiweek', ctx.date, ctx.fiscal, ctx.agendaDays, weeks, ctx.firstDay);
  const section = doc.createElement('section');
  section.className = 'war-calendar__multiweek';
  const table = doc.createElement('table');
  table.className = 'war-calendar__multiweek-grid';
  table.setAttribute('role', 'grid');
  const head = table.createTHead().insertRow();
  const hidden = ctx.weekends === false ? new Set([0, 6]) : new Set<number>();
  const weekday = new Intl.DateTimeFormat(ctx.locale, { weekday: 'short' });
  const days: number[] = [];
  for (let i = 0; i < 7; i++) {
    const dow = (ctx.firstDay + i) % 7;
    if (hidden.has(dow)) continue;
    days.push(i);
    const th = doc.createElement('th');
    th.scope = 'col';
    th.textContent = weekday.format(new Date(2023, 0, 1 + dow));
    head.append(th);
  }
  const body = table.createTBody();
  const todayIso = calendarIsoDay(ctx.today);
  const dayFmt = new Intl.DateTimeFormat(ctx.locale, { month: 'short', day: 'numeric' });
  for (let w = 0; w < weeks; w++) {
    const tr = body.insertRow();
    const first = new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + w * 7);
    const last = new Date(first.getFullYear(), first.getMonth(), first.getDate() + 6);
    tr.setAttribute('aria-label', `${dayFmt.format(first)} - ${dayFmt.format(last)}`);
    for (const i of days) {
      const date = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i);
      const iso = calendarIsoDay(date);
      const td = tr.insertCell();
      td.className = 'war-calendar__multiweek-day war-cal-day';
      td.dataset.date = iso;
      td.setAttribute('role', 'gridcell');
      td.tabIndex = w === 0 && i === days[0] ? 0 : -1;
      const num = doc.createElement('span');
      num.className = 'war-calendar__multiweek-num';
      num.textContent = String(date.getDate());
      td.append(num);
      if (iso === todayIso) td.classList.add('war-cal-day--today');
      for (const event of ctx.events) {
        if (calendarIsoDay(event.start) !== iso) continue;
        const e = doc.createElement('div');
        e.className = 'war-calendar__multiweek-event';
        e.textContent = event.title;
        td.append(e);
      }
    }
  }
  section.append(table);
  return section;
}

export function buildPeriodView(doc: Document, ctx: PeriodViewContext): HTMLElement {
  const el = ctx.view === 'multiweek' ? buildMultiWeek(doc, ctx) : ctx.view === 'agenda' ? buildAgenda(doc, ctx) : ctx.view === 'resources' ? buildResources(doc, ctx) : ctx.view === 'heatmap' ? buildHeatmap(doc, ctx) : buildMiniMonths(doc, ctx);
  el.id = `${ctx.id}-period`;
  return el;
}
