/** Pure resource-timeline maths: trees, grouping, sorting, filtering, lanes, utilisation, windows, state. */
import type { CalendarResourceRules } from './rule-types.js';
export interface CalendarResource extends CalendarResourceRules {
  id: string;
  title: string;
  parentId?: string | null;
  group?: string;
  order?: number;
  capacityMinutes?: number;
  /** Whether events of this resource may overlap; overrides the calendar's `eventOverlap`. */
  eventOverlap?: boolean;
  capacity?: number; // load it takes at the same moment before it conflicts
  /** Working window `HH:MM-HH:MM` for this resource; the lane marks time outside it. */
  hours?: string;
  extendedProps?: Readonly<Record<string, unknown>>;
}

export interface CalendarResourceRow { resource: CalendarResource; depth: number; hasChildren: boolean; expanded: boolean }

/** Flattens a parent/child list into visible rows; collapsed parents hide descendants. */
export function calendarResourceRows(
  resources: readonly CalendarResource[],
  collapsed: ReadonlySet<string> = new Set(),
): CalendarResourceRow[] {
  const byParent = new Map<string | null, CalendarResource[]>();
  const ids = new Set(resources.map((r) => r.id));
  for (const r of resources) {
    const parent = r.parentId && ids.has(r.parentId) && r.parentId !== r.id ? r.parentId : null;
    const list = byParent.get(parent) ?? [];
    list.push(r);
    byParent.set(parent, list);
  }
  const rows: CalendarResourceRow[] = [];
  const seen = new Set<string>();
  const walk = (parent: string | null, depth: number): void => {
    for (const resource of byParent.get(parent) ?? []) {
      if (seen.has(resource.id)) continue;
      seen.add(resource.id);
      const hasChildren = (byParent.get(resource.id) ?? []).length > 0;
      const expanded = !collapsed.has(resource.id);
      rows.push({ resource, depth, hasChildren, expanded });
      if (hasChildren && expanded) walk(resource.id, depth + 1);
    }
  };
  walk(null, 0);
  return rows;
}

/** Groups resources by `group` (or another field), keeping first-seen group order. */
export function calendarGroupResources(
  resources: readonly CalendarResource[],
  field: 'group' | ((r: CalendarResource) => string) = 'group',
): { key: string; resources: CalendarResource[] }[] {
  const groups = new Map<string, CalendarResource[]>();
  for (const r of resources) {
    const key = (typeof field === 'function' ? field(r) : r.group) ?? '';
    const list = groups.get(key) ?? [];
    list.push(r);
    groups.set(key, list);
  }
  return [...groups].map(([key, list]) => ({ key, resources: list }));
}

/** Stable sort by `order`, then title (locale aware), or by a custom comparator. */
export function calendarSortResources(
  resources: readonly CalendarResource[],
  compare?: (a: CalendarResource, b: CalendarResource) => number,
  locale?: string,
): CalendarResource[] {
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const fallback = (a: CalendarResource, b: CalendarResource): number =>
    (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) || collator.compare(a.title, b.title);
  return resources
    .map((r, i) => ({ r, i }))
    .sort((x, y) => (compare ?? fallback)(x.r, y.r) || x.i - y.i)
    .map((x) => x.r);
}

/** Case-insensitive title search; matching resources keep their ancestors so the tree stays readable. */
export function calendarFilterResources(
  resources: readonly CalendarResource[],
  query: string,
  predicate?: (r: CalendarResource) => boolean,
): CalendarResource[] {
  const q = query.trim().toLowerCase();
  if (q === '' && !predicate) return [...resources];
  const byId = new Map(resources.map((r) => [r.id, r]));
  const keep = new Set<string>();
  for (const r of resources) {
    if ((q === '' || r.title.toLowerCase().includes(q)) && (!predicate || predicate(r))) {
      let cur: CalendarResource | undefined = r;
      while (cur && !keep.has(cur.id)) {
        keep.add(cur.id);
        cur = cur.parentId ? byId.get(cur.parentId) : undefined;
      }
    }
  }
  return resources.filter((r) => keep.has(r.id));
}

export interface CalendarLaneEvent {
  id: string;
  start: Date;
  end: Date;
  resourceIds?: readonly string[];
}

/** Events per resource; an event with several resource ids appears under each. */
export function calendarEventsByResource<T extends CalendarLaneEvent>(events: readonly T[]): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const e of events) {
    for (const id of e.resourceIds && e.resourceIds.length > 0 ? e.resourceIds : ['']) {
      const list = out.get(id) ?? [];
      list.push(e);
      out.set(id, list);
    }
  }
  return out;
}

/** Greedy lane assignment so overlapping events stack; returns lane per id and the lane count. */
export function calendarStackLanes(events: readonly CalendarLaneEvent[]): { lanes: Map<string, number>; count: number } {
  const sorted = [...events].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
  const ends: number[] = [];
  const lanes = new Map<string, number>();
  for (const e of sorted) {
    let lane = ends.findIndex((end) => end <= e.start.getTime());
    if (lane === -1) lane = ends.length;
    ends[lane] = Math.max(e.end.getTime(), e.start.getTime() + 1);
    lanes.set(e.id, lane);
  }
  return { lanes, count: ends.length };
}

/** Row height that grows with the lane count (never below one lane). */
export function calendarRowHeight(laneCount: number, laneHeight = 28, padding = 4): number {
  return Math.max(1, laneCount) * laneHeight + padding * 2;
}

/** Booked minutes within `[start, end)` against capacity; overlapping events are merged first. */
export function calendarUtilisation(
  events: readonly CalendarLaneEvent[],
  range: { start: Date; end: Date },
  capacityMinutes: number,
): { bookedMinutes: number; ratio: number; overbooked: boolean } {
  const spans = events
    .map((e) => [Math.max(e.start.getTime(), range.start.getTime()), Math.min(e.end.getTime(), range.end.getTime())] as const)
    .filter(([s, f]) => f > s)
    .sort((a, b) => a[0] - b[0]);
  let booked = 0;
  let cursor = -Infinity;
  for (const [s, f] of spans) {
    const from = Math.max(s, cursor);
    if (f > from) booked += f - from;
    cursor = Math.max(cursor, f);
  }
  const bookedMinutes = Math.round(booked / 60000);
  const ratio = capacityMinutes > 0 ? bookedMinutes / capacityMinutes : bookedMinutes > 0 ? Infinity : 0;
  return { bookedMinutes, ratio, overbooked: ratio > 1 };
}

/** Rows to render for a scroll position (fixed row height) with overscan on both sides. */
export function calendarVisibleWindow(
  scrollTop: number,
  viewportHeight: number,
  rowHeight: number,
  total: number,
  overscan = 3,
): { start: number; end: number; offset: number } {
  const first = Math.floor(Math.max(0, scrollTop) / rowHeight);
  const last = Math.ceil((Math.max(0, scrollTop) + viewportHeight) / rowHeight);
  const start = Math.max(0, first - overscan);
  const end = Math.min(total, last + overscan);
  return { start, end, offset: start * rowHeight };
}

/** Moves an event between resources (a multi-resource event swaps just the dragged lane). */
export function calendarMoveEventResource(resourceIds: readonly string[], from: string, to: string): string[] {
  if (from === to) return [...resourceIds];
  const next = resourceIds.map((id) => (id === from ? to : id));
  return next.filter((id, i) => next.indexOf(id) === i);
}

/** Whether `candidate` may be placed on a resource given its overlap policy. */
export function calendarOverlapAllowed(
  candidate: CalendarLaneEvent,
  existing: readonly CalendarLaneEvent[],
  policy: { allowOverlap: boolean; maxConcurrent?: number },
): boolean {
  const overlapping = existing.filter(
    (e) => e.id !== candidate.id && e.start < candidate.end && candidate.start < e.end,
  ).length;
  if (policy.maxConcurrent !== undefined) return overlapping + 1 <= policy.maxConcurrent;
  return policy.allowOverlap || overlapping === 0;
}

/** Column order for a multi-resource day grid: date-first or resource-first. */
export function calendarColumnGroups(
  dates: readonly string[],
  resourceIds: readonly string[],
  mode: 'date-first' | 'resource-first',
): { date: string; resourceId: string }[] {
  const out: { date: string; resourceId: string }[] = [];
  if (mode === 'date-first') for (const date of dates) for (const resourceId of resourceIds) out.push({ date, resourceId });
  else for (const resourceId of resourceIds) for (const date of dates) out.push({ date, resourceId });
  return out;
}

/** Clamps the resource pane width. */
export function calendarClampPaneWidth(width: number, min = 120, max = 480): number {
  return Math.min(max, Math.max(min, Number.isFinite(width) ? width : min));
}

export interface CalendarTimelineTier {
  unit: 'month' | 'week' | 'day' | 'hour';
  cells: { start: Date; end: Date; label: string }[];
}

/** Header tiers for a zoom level: coarse unit on top, slot unit below. */
export function calendarTimelineTiers(
  range: { start: Date; end: Date },
  zoom: 'day' | 'week' | 'month',
  locale?: string,
): CalendarTimelineTier[] {
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o);
  const make = (unit: CalendarTimelineTier['unit'], step: (d: Date) => Date, label: (d: Date) => string, align: (d: Date) => Date): CalendarTimelineTier => {
    const cells: CalendarTimelineTier['cells'] = [];
    for (let d = align(range.start); d < range.end; d = step(d)) cells.push({ start: d, end: step(d), label: label(d) });
    return { unit, cells };
  };
  const day = (d: Date, n = 1) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  if (zoom === 'day') {
    return [
      make('day', (d) => day(d), (d) => fmt({ dateStyle: 'medium' }).format(d), (d) => day(d, 0)),
      make('hour', (d) => new Date(d.getTime() + 3_600_000), (d) => fmt({ hour: 'numeric' }).format(d), (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours())),
    ];
  }
  if (zoom === 'week') {
    return [
      make('week', (d) => day(d, 7), (d) => fmt({ month: 'short', day: 'numeric' }).format(d), (d) => day(d, -d.getDay())),
      make('day', (d) => day(d), (d) => fmt({ weekday: 'short', day: 'numeric' }).format(d), (d) => day(d, 0)),
    ];
  }
  return [
    make('month', (d) => new Date(d.getFullYear(), d.getMonth() + 1, 1), (d) => fmt({ month: 'long', year: 'numeric' }).format(d), (d) => new Date(d.getFullYear(), d.getMonth(), 1)),
    make('week', (d) => day(d, 7), (d) => fmt({ month: 'short', day: 'numeric' }).format(d), (d) => day(d, -d.getDay())),
  ];
}

export interface CalendarResourceViewState {
  collapsed: string[];
  query: string;
  paneWidth: number;
  zoom: 'day' | 'week' | 'month';
  scrollTop: number;
}

/** Serialises resource view state for storage. */
export function calendarSerializeViewState(state: CalendarResourceViewState): string {
  return JSON.stringify(state);
}

/** Parses stored state; invalid or partial input falls back to defaults field by field. */
export function calendarParseViewState(text: string | null | undefined): CalendarResourceViewState {
  const base: CalendarResourceViewState = { collapsed: [], query: '', paneWidth: 240, zoom: 'week', scrollTop: 0 };
  let raw: unknown;
  try {
    raw = text ? JSON.parse(text) : null;
  } catch {
    return base;
  }
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  return {
    collapsed: Array.isArray(r.collapsed) ? r.collapsed.filter((x): x is string => typeof x === 'string') : base.collapsed,
    query: typeof r.query === 'string' ? r.query : base.query,
    paneWidth: typeof r.paneWidth === 'number' ? calendarClampPaneWidth(r.paneWidth) : base.paneWidth,
    zoom: r.zoom === 'day' || r.zoom === 'week' || r.zoom === 'month' ? r.zoom : base.zoom,
    scrollTop: typeof r.scrollTop === 'number' && r.scrollTop >= 0 ? r.scrollTop : base.scrollTop,
  };
}

/** Immutable resource CRUD used by the dynamic resource API. */
export const calendarResourceOps = {
  add: (list: readonly CalendarResource[], resource: CalendarResource): CalendarResource[] =>
    list.some((r) => r.id === resource.id) ? [...list] : [...list, resource],
  update: (list: readonly CalendarResource[], id: string, patch: Partial<Omit<CalendarResource, 'id'>>): CalendarResource[] =>
    list.map((r) => (r.id === id ? { ...r, ...patch } : r)),
  /** Removes a resource and its descendants. */
  remove: (list: readonly CalendarResource[], id: string): CalendarResource[] => {
    const drop = new Set([id]);
    for (let grew = true; grew; ) {
      grew = false;
      for (const r of list) if (r.parentId && drop.has(r.parentId) && !drop.has(r.id)) {
        drop.add(r.id);
        grew = true;
      }
    }
    return list.filter((r) => !drop.has(r.id));
  },
};
