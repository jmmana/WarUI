/** Conflict and capacity detection, downloaded only when the calendar is asked for it (CALE-A15-F01, F03, F05, F06). */
import type { EventApi } from './events.js';
import type { CalendarResource } from './resources.js';
import { calendarFindConflicts, calendarResourceLoad, type CalendarResourceLoad, type CalendarSlotEvent } from './conflicts.js';

export interface CalendarConflictDetection {
  enabled?: boolean;
  /** `resource` (default) pairs only events of one resource; `global` pairs any two. */
  scope?: 'resource' | 'global';
}

export interface CalendarConflictMarks {
  enabled?: boolean;
  style?: 'stripe' | 'badge' | 'outline';
}

export interface CalendarDetectedConflict {
  a: string;
  b: string;
  resourceId?: string;
  start: Date;
  end: Date;
}

export interface CalendarCapacityExceeded {
  resourceId: string;
  peak: number;
  capacity: number;
  start: Date;
}

export interface CalendarRuleData {
  events: readonly EventApi[];
  resources: readonly CalendarResource[];
  scope: 'resource' | 'global';
  /** Property of `extendedProps` that says how much capacity an event takes. */
  loadField: string;
}

/** One slot per resource of each event; a load that is not a positive number counts as 1. */
function getSlots(data: CalendarRuleData): CalendarSlotEvent[] {
  return data.events.flatMap((event) => {
    if (event.extendedProps['display'] === 'background') return [];
    const raw = Number(event.extendedProps[data.loadField] ?? 1);
    const slot = { id: event.id, start: event.start.getTime(), end: event.renderEnd.getTime(), load: raw > 0 ? raw : 1 };
    return event.resourceIds.length ? event.resourceIds.map((resourceId) => ({ ...slot, resourceId })) : [slot];
  });
}

/** Load of one resource over a range against its capacity; no capacity means no limit. */
export function getResourceLoad(data: CalendarRuleData, resourceId: string, start: Date, end: Date): CalendarResourceLoad {
  const capacity = data.resources.find((r) => r.id === resourceId)?.capacity ?? Number.POSITIVE_INFINITY;
  return calendarResourceLoad(getSlots(data), resourceId, capacity, start.getTime(), end.getTime(), true);
}

/** Overlapping pairs; a resource with a capacity conflicts only where its load passes it. */
export function getConflicts(data: CalendarRuleData): CalendarDetectedConflict[] {
  const global = data.scope === 'global';
  const slots = getSlots(data);
  const byId = new Map(data.events.map((event) => [event.id, event]));
  const found = new Map<string, CalendarDetectedConflict>();
  // With resources on the calendar, an event of none cannot take anybody's place.
  const used = global || !data.resources.length ? slots : slots.filter((slot) => slot.resourceId !== undefined);
  for (const pair of calendarFindConflicts(used, global ? 'all' : 'resource')) {
    if (pair.a === pair.b) continue;
    const a = byId.get(pair.a)!;
    const b = byId.get(pair.b)!;
    const start = new Date(Math.max(a.start.getTime(), b.start.getTime()));
    const end = new Date(Math.min(a.renderEnd.getTime(), b.renderEnd.getTime()));
    const limited = data.resources.find((r) => r.id === pair.resourceId)?.capacity !== undefined;
    if (limited && !getResourceLoad(data, pair.resourceId!, start, end).exceeded) continue;
    found.set(`${pair.a} ${pair.b} ${pair.resourceId ?? ''}`, { ...pair, start, end });
  }
  return [...found.values()];
}

/** The resources whose load passes their capacity at some moment. */
export function getExceededResources(data: CalendarRuleData): CalendarCapacityExceeded[] {
  const slots = getSlots(data);
  return data.resources.flatMap((resource) => {
    if (resource.capacity === undefined) return [];
    const load = calendarResourceLoad(slots, resource.id, resource.capacity, -8.64e15, 8.64e15, true);
    return load.exceededAt === undefined ? [] : [{ resourceId: resource.id, peak: load.peak, capacity: load.capacity, start: new Date(load.exceededAt) }];
  });
}

const MARKS = ['war-calendar__event--conflict', 'war-calendar__event--conflict-stripe', 'war-calendar__event--conflict-badge', 'war-calendar__event--conflict-outline'];

/** Takes the marks off an event element. */
function handleMarkReset(element: HTMLElement): void {
  if (!element.hasAttribute('data-conflict')) return;
  element.classList.remove(...MARKS);
  element.removeAttribute('data-conflict');
  element.style.removeProperty('outline');
  element.style.removeProperty('border-inline-start');
  element.querySelector(':scope > .war-calendar__conflict-sign')?.remove();
}

/** Puts the class, `data-conflict` and a `!` sign that names the other events. */
function setMark(element: HTMLElement, style: 'stripe' | 'badge' | 'outline', text: string): void {
  element.classList.add(MARKS[0]!, `${MARKS[0]}-${style}`);
  element.setAttribute('data-conflict', '');
  const sign = element.ownerDocument.createElement('span');
  sign.className = 'war-calendar__conflict-sign';
  sign.setAttribute('role', 'img');
  sign.setAttribute('aria-label', text);
  sign.title = text;
  sign.textContent = '! ';
  element.prepend(sign);
  if (style === 'outline') element.style.outline = '2px dashed currentColor';
  if (style === 'stripe') element.style.borderInlineStart = '4px double currentColor';
}

/** Marks the drawn events that conflict and clears the rest. */
export function renderConflictMarks(
  root: ParentNode,
  conflicts: readonly CalendarDetectedConflict[],
  events: readonly EventApi[],
  style: 'stripe' | 'badge' | 'outline',
  tooltip: ((others: EventApi[]) => string) | null,
): void {
  for (const element of root.querySelectorAll<HTMLElement>('[data-event-id]')) {
    handleMarkReset(element);
    const id = element.dataset['eventId']!;
    const others = new Set(conflicts.flatMap((c) => (c.a === id ? [c.b] : c.b === id ? [c.a] : [])));
    if (!others.size) continue;
    const named = events.filter((event) => others.has(event.id));
    setMark(element, style, tooltip ? tooltip(named) : `Conflicts with ${named.map((event) => event.title).join(', ')}`);
  }
}

/** The options that decide what is found and how it is marked. */
export interface CalendarConflictSettings {
  conflictDetection: CalendarConflictDetection | null;
  conflictIndicator: CalendarConflictMarks | null;
  conflictTooltip: ((others: EventApi[]) => string) | null;
}

/** Marks the drawn events; returns what to report, or null when it is what was reported before. */
export function syncConflictMarks(
  root: ParentNode,
  data: CalendarRuleData,
  settings: CalendarConflictSettings,
  previousKey: string,
): { key: string; conflicts: CalendarDetectedConflict[]; exceeded: CalendarCapacityExceeded[] } | null {
  const enabled = !!settings.conflictDetection?.enabled;
  const conflicts = enabled ? getConflicts(data) : [];
  const marks = settings.conflictIndicator;
  renderConflictMarks(root, marks?.enabled === false ? [] : conflicts, data.events, marks?.style ?? 'stripe', settings.conflictTooltip);
  const exceeded = enabled ? getExceededResources(data) : [];
  const key = JSON.stringify([conflicts, exceeded]);
  return key === (previousKey || '[[],[]]') ? null : { key, conflicts, exceeded };
}
