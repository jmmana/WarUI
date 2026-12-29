/**
 * What the time rules draw after each layout: buffers, blackouts, and the marks of locked and
 * out-of-availability events (CALE-A15-F07, F09, F10, F11).
 */
import type { EventApi } from './events.js';
import type { CalendarRuleGuardHost } from './rule-types.js';
import { getAway, getBlackouts, getBuffers, getWall, isLocked, type CalendarBlocked } from './time-rules.js';

const MINUTE = 60_000;
const DAY = 86_400_000;
const DRAWN = 'war-calendar__rule-mark';
let count = 0;

/** A text that is part of the description of an element, beside what already describes it. */
export function setDescription(element: HTMLElement, text: string): void {
  const note = element.ownerDocument.createElement('span');
  note.className = DRAWN;
  note.id = `war-calendar-rule-${++count}`;
  note.hidden = true;
  note.textContent = text;
  element.setAttribute('aria-describedby', [element.getAttribute('aria-describedby'), note.id].filter(Boolean).join(' '));
  element.append(note);
}

/** Takes the earlier marks and their part of the descriptions away. */
function handleReset(root: HTMLElement): void {
  for (const mark of root.querySelectorAll<HTMLElement>(`.${DRAWN}`)) {
    const owner = mark.parentElement;
    const kept = (owner?.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id && id !== mark.id);
    if (kept.length) owner!.setAttribute('aria-describedby', kept.join(' '));
    else owner?.removeAttribute('aria-describedby');
    mark.remove();
  }
}

/** The faded extension of one event, beside it in the grid. */
function renderBuffer(element: HTMLElement, side: 'before' | 'after', minutes: number, ppm: number): void {
  const top = parseFloat(element.style.insetBlockStart || '0');
  const height = parseFloat(element.style.blockSize || '0');
  const zone = element.ownerDocument.createElement('div');
  zone.className = `${DRAWN} war-calendar__buffer war-calendar__buffer--${side}`;
  zone.setAttribute('aria-hidden', 'true');
  zone.style.cssText = 'position:absolute;pointer-events:none;opacity:0.35;background:currentColor';
  zone.style.insetInlineStart = element.style.insetInlineStart;
  zone.style.inlineSize = element.style.inlineSize;
  zone.style.insetBlockStart = `${side === 'before' ? top - minutes * ppm : top + height}px`;
  zone.style.blockSize = `${minutes * ppm}px`;
  element.parentElement?.append(zone);
}

/** Marks one event: buffers, lock, blackout and availability. */
function renderEventMarks(host: CalendarRuleGuardHost, element: HTMLElement, event: EventApi): void {
  const o = host.options();
  const { before, after } = getBuffers(host, event, event.resourceIds);
  const texts = [before ? `${before} min setup before` : '', after ? `${after} min cleanup after` : ''].filter(Boolean);
  if (o.showBuffers && !event.allDay) {
    if (before) renderBuffer(element, 'before', before, host.pixelsPerMinute());
    if (after) renderBuffer(element, 'after', after, host.pixelsPerMinute());
  }
  const isHeld = o.lockMode !== null && isLocked(event);
  element.toggleAttribute('data-locked', isHeld);
  if (isHeld) {
    element.setAttribute('aria-readonly', 'true');
    element.style.cursor = 'not-allowed';
    element.querySelectorAll('.war-calendar__resize-handle').forEach((handle) => handle.remove());
    texts.push('Locked');
  } else element.removeAttribute('aria-readonly');
  const hit = getBlackouts(host, { start: event.start, end: event.renderEnd }).find((b) => !b.resourceIds || b.resourceIds.some((id) => event.resourceIds.includes(id)));
  element.classList.toggle('war-calendar__event--blackout', !!hit);
  if (hit) texts.push(`Blocked: ${hit.label}`);
  const away = !event.allDay && getAway(host, { start: event.start, end: event.renderEnd, resourceIds: event.resourceIds });
  element.classList.toggle('war-calendar__event--outside-availability', !!away);
  if (away) texts.push('Outside availability');
  element.style.outlineStyle = hit || away ? 'dotted' : element.style.outlineStyle;
  if (texts.length) setDescription(element, texts.join(', '));
}

/** Shades the slots of the blackouts that cover every resource and names each blocked run once. */
function renderBlackoutCells(host: CalendarRuleGuardHost, root: HTMLElement): void {
  const named = new Set<string>();
  const days = new Map<string, CalendarBlocked[]>();
  // Cells are wall clock times of the shown zone, so the blackouts are compared as shown too.
  const getShownOn = (date: Date): CalendarBlocked[] =>
    getBlackouts(host, { start: new Date(date.getTime() - 2 * DAY), end: new Date(date.getTime() + 3 * DAY) })
      .filter((b) => !b.resourceIds)
      .map((b) => ({ ...b, start: getWall(host, b.start), end: getWall(host, b.end) }));
  for (const cell of root.querySelectorAll<HTMLElement>('[data-date][data-minutes]')) {
    const [year, month, day] = cell.dataset['date']!.split('-').map(Number) as [number, number, number];
    const start = new Date(year, month - 1, day, 0, Number(cell.dataset['minutes']));
    const iso = cell.dataset['date']!;
    const shown = days.get(iso) ?? getShownOn(new Date(year, month - 1, day));
    days.set(iso, shown);
    const end = new Date(start.getTime() + MINUTE);
    const hit = shown.find((b) => b.start < end && b.end > start);
    cell.classList.toggle('war-calendar__cell--blackout', !!hit);
    cell.style.backgroundImage = hit ? 'repeating-linear-gradient(45deg, transparent 0 4px, color-mix(in srgb, currentColor 18%, transparent) 4px 8px)' : '';
    const run = hit && `${cell.dataset['date']!} ${hit.start.getTime()} ${hit.label}`;
    if (!run || named.has(run)) continue;
    named.add(run);
    setDescription(cell, `Blocked: ${hit.label}`);
  }
}

/** Draws the marks of the time rules over what the calendar has just laid out. */
export function renderTimeMarks(host: CalendarRuleGuardHost): void {
  const root = host.root();
  if (!root) return;
  handleReset(root);
  const o = host.options();
  if (o.blackouts) renderBlackoutCells(host, root);
  for (const element of root.querySelectorAll<HTMLElement>('[data-event-id]')) {
    const event = host.getEvent(element.dataset['eventId']!);
    if (event) renderEventMarks(host, element, event);
  }
}
