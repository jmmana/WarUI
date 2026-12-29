/** Conflict and capacity detection, downloaded only when the calendar is asked for it (CALE-A15-F01, F03, F05, F06). */
import type { EventApi } from './events.js';
import { resolveLocale } from './month.js';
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
  /** Shows the text of the mark beside the event on hover and focus; `true` by default. */
  tooltip?: boolean;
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
const TOOLTIP = 'war-calendar__conflict-tooltip';

/** How the marks of one calendar are drawn; kept to mark events that are drawn later, as in the "more" list. */
interface MarkLook {
  style: 'stripe' | 'badge' | 'outline';
  tooltip: boolean;
  locale: string | null;
  /** The event with the wall-clock dates the grid shows. */
  shown: (event: EventApi) => EventApi;
  describe: ((others: EventApi[]) => string) | null;
}

const drawn = new WeakMap<HTMLElement, { conflicts: readonly CalendarDetectedConflict[]; events: readonly EventApi[]; look: MarkLook }>();
const anchors = new WeakMap<HTMLElement, Element>();
let markCount = 0;

/** `Conflicts with 1 event: Title (id, 12 Mar, 9:00 – 10:00)`; `conflictTooltip` replaces it, also to translate it. */
function formatOthers(others: readonly EventApi[], { locale, shown }: MarkLook): string {
  const tag = locale === null ? undefined : resolveLocale(locale);
  const day: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const named = others.map((event) => {
    const format = new Intl.DateTimeFormat(tag, event.allDay ? day : { ...day, hour: 'numeric', minute: '2-digit' });
    const { start, renderEnd } = shown(event);
    // The end of an all-day event is the start of the next day, which is not one of its days.
    const end = event.allDay ? new Date(renderEnd.getTime() - 1) : renderEnd;
    return `${event.title} (${event.id}, ${format.formatRange(start, end)})`;
  });
  return `Conflicts with ${others.length} ${others.length === 1 ? 'event' : 'events'}: ${named.join('; ')}`;
}

/** The text of a mark; a `conflictTooltip` that fails leaves the built-in one. */
function getMarkText(others: EventApi[], look: MarkLook): string {
  if (look.describe) {
    try {
      const text: unknown = look.describe(others);
      if (typeof text === 'string') return text;
    } catch (error) {
      console.error('WarCalendar: conflictTooltip threw.', error);
    }
  }
  return formatOthers(others, look);
}

/** Takes our marks, and only our part of the description, off an event element. */
function handleMarkReset(element: HTMLElement): void {
  if (!element.hasAttribute('data-conflict')) return;
  element.classList.remove(...MARKS);
  element.removeAttribute('data-conflict');
  element.style.removeProperty('outline');
  element.style.removeProperty('border-inline-start');
  const text = element.querySelector(':scope > .war-calendar__conflict-text');
  const kept = (element.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id && id !== text?.id);
  if (kept.length) element.setAttribute('aria-describedby', kept.join(' '));
  else element.removeAttribute('aria-describedby');
  text?.remove();
  element.querySelector(':scope > .war-calendar__conflict-sign')?.remove();
}

/** Puts the class, `data-conflict`, a `!` sign and the description that names the other events. */
function setMark(element: HTMLElement, look: MarkLook, text: string): void {
  element.classList.add(MARKS[0]!, `${MARKS[0]}-${look.style}`);
  element.setAttribute('data-conflict', '');
  const doc = element.ownerDocument;
  const sign = doc.createElement('span');
  sign.className = 'war-calendar__conflict-sign';
  sign.setAttribute('aria-hidden', 'true');
  sign.textContent = '! ';
  // The event has its own `aria-label`, so the text reaches screen readers as its description.
  const description = doc.createElement('span');
  description.className = 'war-calendar__conflict-text';
  description.id = `war-calendar-conflict-${++markCount}`;
  description.hidden = true;
  description.textContent = text;
  element.setAttribute('aria-describedby', [element.getAttribute('aria-describedby'), description.id].filter(Boolean).join(' '));
  element.prepend(sign, description);
  if (look.style === 'outline') element.style.outline = '2px dashed currentColor';
  if (look.style === 'stripe') element.style.borderInlineStart = '4px double currentColor';
  if (look.style === 'badge') sign.style.cssText = 'display:inline-block;padding:0 0.25rem;margin-inline-end:0.25rem;border:1px solid currentColor;border-radius:1rem;font-weight:bold';
}

/** Removes the tooltip of a calendar. */
function handleTooltipClose(root: HTMLElement): void {
  root.querySelector(`:scope > .${TOOLTIP}`)?.remove();
}

/** Puts `floating`, already in the calendar, under `anchor`; above it at the bottom, and never past a side. */
export function setPlacementUnder(root: HTMLElement, anchor: Element, floating: HTMLElement): void {
  floating.style.left = '0px';
  floating.style.top = '0px';
  const box = anchor.getBoundingClientRect();
  const outer = root.getBoundingClientRect();
  const below = box.bottom - outer.top;
  const above = box.top - outer.top - floating.offsetHeight;
  floating.style.left = `${Math.max(0, Math.min(box.left - outer.left, outer.width - floating.offsetWidth))}px`;
  floating.style.top = `${below + floating.offsetHeight > outer.height && above >= 0 ? above : below}px`;
}

/** Shows the description of a marked event under it. */
function handleTooltipOpen(root: HTMLElement, target: EventTarget | null): void {
  const element = (target as Element | null)?.closest?.<HTMLElement>('[data-conflict]');
  handleTooltipClose(root);
  if (!element || !drawn.get(root)?.look.tooltip) return;
  const tooltip = root.ownerDocument.createElement('div');
  tooltip.className = TOOLTIP;
  // The same text is already the description of the event.
  tooltip.setAttribute('aria-hidden', 'true');
  tooltip.textContent = element.querySelector('.war-calendar__conflict-text')?.textContent ?? '';
  tooltip.style.cssText =
    'position:absolute;z-index:20;inline-size:max-content;max-inline-size:min(20rem,100%);box-sizing:border-box;padding:0.25rem 0.5rem;font-size:0.75rem;pointer-events:none;border:1px solid currentColor;border-radius:var(--war-radius-sm, 0.25rem);background:var(--war-color-surface, Canvas);color:var(--war-color-on-surface, CanvasText)';
  root.append(tooltip);
  setPlacementUnder(root, element, tooltip);
  anchors.set(tooltip, element);
  // Focus can move the grid after this; place it again once the frame is laid out.
  root.ownerDocument.defaultView?.requestAnimationFrame?.(() => {
    if (tooltip.isConnected) setPlacementUnder(root, element, tooltip);
  });
}

/** Puts the marks of the last result on every event drawn now. */
function applyMarks(root: HTMLElement): void {
  const state = drawn.get(root);
  if (!state) return;
  const { conflicts, events, look } = state;
  handleTooltipClose(root);
  for (const element of root.querySelectorAll<HTMLElement>('[data-event-id]')) {
    handleMarkReset(element);
    const id = element.dataset['eventId']!;
    const others = new Set(conflicts.flatMap((c) => (c.a === id ? [c.b] : c.b === id ? [c.a] : [])));
    if (!others.size) continue;
    const named = events.filter((event) => others.has(event.id));
    setMark(element, look, getMarkText(named, look));
  }
}

/** Listens once per calendar: tooltip on hover and focus, and marks for lists opened after the draw. */
function loadMarkListeners(root: HTMLElement): void {
  // Focusing an event may scroll the grid after the tooltip is placed, so it follows.
  root.addEventListener('scroll', () => {
    const tooltip = root.querySelector<HTMLElement>(`:scope > .${TOOLTIP}`);
    const anchor = tooltip && anchors.get(tooltip);
    if (anchor) setPlacementUnder(root, anchor, tooltip);
  }, true);
  root.addEventListener('pointerover', (e) => handleTooltipOpen(root, e.target));
  root.addEventListener('pointerout', () => handleTooltipClose(root));
  root.addEventListener('focusin', (e) => handleTooltipOpen(root, e.target));
  root.addEventListener('focusout', () => handleTooltipClose(root));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') handleTooltipClose(root);
  });
  root.addEventListener('click', () => {
    setTimeout(() => {
      if (root.querySelector('.war-calendar__popover')) applyMarks(root);
    });
  }, true);
}

/** Marks the drawn events that conflict and clears the rest. */
export function renderConflictMarks(root: HTMLElement, conflicts: readonly CalendarDetectedConflict[], events: readonly EventApi[], look: MarkLook): void {
  if (!drawn.has(root)) loadMarkListeners(root);
  drawn.set(root, { conflicts, events, look });
  applyMarks(root);
}

/** Every event held, for a check without a range: a recurring series counts only where it is drawn. */
export function getHeldEvents(all: readonly EventApi[], visible: readonly EventApi[]): EventApi[] {
  const single = all.filter((event) => !event.recurrence && typeof event.extendedProps['rrule'] !== 'string');
  return [...new Map([...single, ...visible].map((event) => [event.id, event])).values()];
}

/** The options that decide what is found and how it is marked. */
export interface CalendarConflictSettings {
  conflictDetection: CalendarConflictDetection | null;
  conflictIndicator: CalendarConflictMarks | null;
  conflictTooltip: ((others: EventApi[]) => string) | null;
  locale?: string | null;
  shown?: (event: EventApi) => EventApi;
}

/** Marks the drawn events; returns what to report, or null when it is what was reported before. */
export function syncConflictMarks(
  root: HTMLElement,
  data: CalendarRuleData,
  settings: CalendarConflictSettings,
  previousKey: string,
): { key: string; conflicts: CalendarDetectedConflict[]; exceeded: CalendarCapacityExceeded[] } | null {
  const enabled = !!settings.conflictDetection?.enabled;
  const conflicts = enabled ? getConflicts(data) : [];
  const marks = settings.conflictIndicator;
  const look: MarkLook = { style: marks?.style ?? 'stripe', tooltip: marks?.tooltip !== false, locale: settings.locale ?? null, describe: settings.conflictTooltip, shown: settings.shown ?? ((event) => event) };
  renderConflictMarks(root, marks?.enabled === false ? [] : conflicts, data.events, look);
  const exceeded = enabled ? getExceededResources(data) : [];
  const key = JSON.stringify([conflicts, exceeded]);
  return key === (previousKey || '[[],[]]') ? null : { key, conflicts, exceeded };
}
