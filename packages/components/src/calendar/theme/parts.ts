/** Part names, state attributes and consumer classes (F10, F12). */
import type { EventApi } from '../events.js';
import type { CalendarClassNames, CalendarPartName, CalendarPartState } from './theme-options.js';

/** Part name to the elements that are that part. The names are covered by semver. */
export const CALENDAR_PARTS: ReadonlyArray<readonly [CalendarPartName, string]> = [
  ['header', '[data-region="header"]'],
  ['toolbar', '[data-region="toolbar"]'],
  ['body', '[data-region="body"]'],
  ['footer', '[data-region="footer"]'],
  ['title', '.war-calendar__title,.war-calendar__title-button,.war-calendar__toolbar-title'],
  ['button', 'button:not([data-event-id]):not(.war-calendar__more)'],
  ['grid', '.war-calendar__grid'],
  ['header-cell', 'th,[role="columnheader"]'],
  ['day-cell', '.war-calendar__day,.war-calendar__multiweek-day,td[data-date]'],
  ['day-number', '.war-calendar__daynum,.war-calendar__multiweek-num'],
  ['week-number', '.war-calendar__weeknumber'],
  ['time-gutter', '.war-calendar__slot-label'],
  ['slot', '.war-calendar__slot'],
  ['all-day', '.war-calendar__allday,.war-calendar__allday-row'],
  ['event', '[data-event-id]'],
  ['event-title', '.war-calendar__event-title'],
  ['event-time', '.war-calendar__event-time'],
  ['more-link', '.war-calendar__more'],
  ['popover', '.war-calendar__popover,.war-calendar__more-popover'],
  ['editor', '.war-calendar__editor'],
  ['now-indicator', '.war-calendar__now'],
  ['empty-state', '.war-calendar__agenda-empty'],
  ['resize-handle', '.war-calendar__resize-handle'],
  ['ghost', '.war-calendar__ghost'],
  ['agenda-row', '.war-calendar__agenda-row'],
  ['agenda-heading', '.war-calendar__agenda-heading'],
  ['resource-label', '.war-calendar__resource-label'],
  ['resource-lane', '.war-calendar__resource-lane'],
  ['mini-day', '.war-calendar__mini-day,.war-calendar__jump-day'],
  ['notice', '.war-calendar__toast,.war-calendar__rejection'],
];

export interface PartContext {
  readonly view: string;
  /** ISO date of today in the time zone of the calendar. */
  readonly today: string;
  getEvent(id: string): EventApi | null;
}

const added = new WeakMap<Element, string[]>();

/** The state of one rendered part, as `classNames` and the slots receive it. */
export function getPartState(el: HTMLElement, part: CalendarPartName, context: PartContext): CalendarPartState {
  const event = el.dataset.eventId ? (context.getEvent(el.dataset.eventId) ?? undefined) : undefined;
  const date = el.dataset.date;
  const names = ['today', 'selected', 'weekend', 'outside-month', 'disabled', 'dragging', 'past', 'all-day'];
  return { part, view: context.view, date, event, states: names.filter((name) => el.hasAttribute(`data-${name}`)) };
}

function syncStates(el: HTMLElement, context: PartContext): void {
  const date = el.dataset.date?.slice(0, 10);
  if (date) {
    const weekday = new Date(`${date}T12:00:00`).getDay();
    el.toggleAttribute('data-today', date === context.today);
    el.toggleAttribute('data-past', date < context.today);
    el.toggleAttribute('data-weekend', weekday === 0 || weekday === 6);
  }
  if (el.dataset.part === 'day-cell') el.toggleAttribute('data-outside-month', el.classList.contains('war-calendar__day--outside'));
  const event = el.dataset.eventId ? context.getEvent(el.dataset.eventId) : null;
  if (!event) return;
  el.toggleAttribute('data-all-day', event.allDay);
  el.toggleAttribute('data-past', event.renderEnd.getTime() < Date.now());
}

function syncClasses(el: HTMLElement, part: CalendarPartName, classNames: CalendarClassNames, context: PartContext): void {
  const camel = part.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
  const source = classNames[part] ?? classNames[camel];
  let text: string | null | undefined;
  try {
    text = typeof source === 'function' ? source(getPartState(el, part, context)) : source;
  } catch (error) {
    console.error('WarCalendar: classNames failed', error);
  }
  const next = typeof text === 'string' ? [...new Set(text.split(/\s+/).filter(Boolean))] : [];
  const previous = added.get(el) ?? [];
  for (const name of previous) if (!next.includes(name)) el.classList.remove(name);
  const own = next.filter((name) => previous.includes(name) || !el.classList.contains(name));
  el.classList.add(...own);
  added.set(el, own);
}

function applyPart(el: HTMLElement, part: CalendarPartName, classNames: CalendarClassNames, context: PartContext): void {
  el.dataset.part = part;
  el.setAttribute('part', part);
  syncStates(el, context);
  syncClasses(el, part, classNames, context);
}

/** Marks every part of the calendar with its name, states and consumer classes. */
export function applyParts(root: HTMLElement, classNames: CalendarClassNames, context: PartContext): void {
  applyPart(root, 'root', classNames, context);
  for (const [part, selector] of CALENDAR_PARTS) {
    for (const el of root.querySelectorAll<HTMLElement>(selector)) applyPart(el, part, classNames, context);
  }
}
