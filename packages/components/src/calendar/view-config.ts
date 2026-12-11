/** Pure view configuration: inheritance, overrides, responsive switching, windows and print options. */


export interface CalendarViewDefinition {
  base?: string;
  options?: Record<string, unknown>;
}

/**
 * Resolves options in layers: global < base defaults < per-type override < per-view override.
 * Custom views may extend another custom view; cycles stop at the first repeat.
 */
export function calendarResolveViewOptions(
  views: Readonly<Record<string, CalendarViewDefinition>>,
  name: string,
  global: Readonly<Record<string, unknown>> = {},
  typeOverrides: Readonly<Record<string, Record<string, unknown>>> = {},
): Record<string, unknown> {
  const chain: CalendarViewDefinition[] = [];
  const types: string[] = [];
  const seen = new Set<string>();
  let current: string | undefined = name;
  while (current && !seen.has(current)) {
    seen.add(current);
    types.push(current);
    const def: CalendarViewDefinition | undefined = views[current];
    if (!def) break;
    chain.unshift(def);
    current = def.base;
  }
  let out: Record<string, unknown> = { ...global };
  for (const type of [...types].reverse()) out = { ...out, ...(typeOverrides[type] ?? {}) };
  for (const def of chain) out = { ...out, ...(def.options ?? {}) };
  return out;
}

export interface CalendarResponsiveRule {
  /** Applies when the container width is at least this many px. */
  minWidth: number;
  view: string;
}

/** Picks the view for a width: the rule with the largest `minWidth` not above it, else the fallback. */
export function calendarViewForWidth(width: number, rules: readonly CalendarResponsiveRule[], fallback: string): string {
  let best: CalendarResponsiveRule | undefined;
  for (const r of rules) if (width >= r.minWidth && (!best || r.minWidth > best.minWidth)) best = r;
  return best ? best.view : fallback;
}

/** Month indexes (relative to the anchor month) to render for a scroll position, with overscan. */
export function calendarMonthWindow(
  scrollTop: number,
  viewportHeight: number,
  monthHeight: number,
  overscan = 1,
): { from: number; to: number } {
  const first = Math.floor(scrollTop / monthHeight);
  const last = Math.ceil((scrollTop + viewportHeight) / monthHeight);
  return { from: first - overscan, to: last + overscan };
}

/** Whether a range should extend: within `threshold` px of an end of the scroll area. */
export function calendarShouldExtend(
  scrollTop: number,
  viewportHeight: number,
  contentHeight: number,
  threshold = 120,
): 'start' | 'end' | null {
  if (scrollTop <= threshold) return 'start';
  if (scrollTop + viewportHeight >= contentHeight - threshold) return 'end';
  return null;
}

export interface CalendarPrintOptions {
  title?: string;
  printedOn?: Date | null;
  range?: { start: Date; end: Date } | null;
  breakBy?: 'none' | 'day' | 'week' | 'month';
}

/** Header lines and page-break keys for a print run. */
export function calendarPrintPlan(
  dates: readonly Date[],
  options: CalendarPrintOptions = {},
  locale?: string,
): { header: string[]; breaks: boolean[] } {
  const header: string[] = [];
  if (options.title) header.push(options.title);
  if (options.printedOn) header.push(new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(options.printedOn));
  const key = (d: Date): string => {
    switch (options.breakBy) {
      case 'month': return `${d.getFullYear()}-${d.getMonth()}`;
      case 'week': return `${d.getFullYear()}-${Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000 + 4) / 7)}`;
      case 'day': return d.toDateString();
      default: return '';
    }
  };
  const inRange = (d: Date): boolean => !options.range || (d >= options.range.start && d < options.range.end);
  const list = dates.filter(inRange);
  const breaks = list.map((d, i) => options.breakBy !== undefined && options.breakBy !== 'none' && i > 0 && key(d) !== key(list[i - 1] as Date));
  return { header, breaks };
}

export interface CalendarHeatCell {
  date: string;
  week: number;
  weekday: number;
}

/** Contribution-style grid: columns are weeks, rows weekdays, for one calendar year. */
export function calendarHeatmapGrid(year: number, firstDay = 0): { cells: CalendarHeatCell[]; weeks: number; monthLabels: { month: number; week: number }[] } {
  const start = new Date(year, 0, 1);
  const lead = (start.getDay() - firstDay + 7) % 7;
  const cells: CalendarHeatCell[] = [];
  const labels: { month: number; week: number }[] = [];
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  const total = Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000);
  for (let i = 0; i < total; i++) {
    const d = new Date(year, 0, 1 + i);
    const week = Math.floor((i + lead) / 7);
    cells.push({ date: `${pad(year, 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, week, weekday: (d.getDay() - firstDay + 7) % 7 });
    if (d.getDate() === 1) labels.push({ month: d.getMonth(), week });
  }
  return { cells, weeks: Math.floor((total - 1 + lead) / 7) + 1, monthLabels: labels };
}

export interface CalendarNavState {
  date: Date;
  view: string;
}

/** Serialises date and view to URL query parameters. */
export function calendarNavToQuery(state: CalendarNavState, keys = { date: 'date', view: 'view' }): string {
  const p = new URLSearchParams();
  const d = state.date;
  p.set(keys.date, `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  p.set(keys.view, state.view);
  return p.toString();
}

/** Parses navigation state from a query string; invalid parts are ignored. */
export function calendarNavFromQuery(
  query: string,
  allowedViews: readonly string[],
  keys = { date: 'date', view: 'view' },
): Partial<CalendarNavState> {
  const p = new URLSearchParams(query.replace(/^[?#]/, ''));
  const out: Partial<CalendarNavState> = {};
  const raw = p.get(keys.date);
  const m = raw ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw) : null;
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3])) out.date = d;
  }
  const view = p.get(keys.view);
  if (view && allowedViews.includes(view)) out.view = view;
  return out;
}
