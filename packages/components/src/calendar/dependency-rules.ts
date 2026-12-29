/** Order between linked events: the four link types with lag, cycles, arrows and descriptions (CALE-A15-F14). */
import type { CalendarAttemptedChange, CalendarDependency, CalendarRuleGuardHost } from './rule-types.js';
import { setDescription } from './time-marks.js';
import { formatLength } from './time-rules.js';

const SVG = 'http://www.w3.org/2000/svg';
const VIOLATED = 'war-calendar__event--dependency-violated';

/** The links that are part of a circle: their successor leads back to their predecessor. */
function getCyclic(links: readonly CalendarDependency[]): Set<CalendarDependency> {
  const leads = (start: string, goal: string): boolean => {
    const seen = new Set<string>();
    const open = [start];
    while (open.length) {
      const id = open.pop()!;
      if (id === goal) return true;
      if (seen.has(id)) continue;
      seen.add(id);
      for (const link of links) if (link.from === id) open.push(link.to);
    }
    return false;
  };
  return new Set(links.filter((link) => leads(link.to, link.from)));
}

/** Milliseconds to spare on a link; negative when it is broken. */
function computeSpare(link: CalendarDependency, from: { start: Date; end: Date }, to: { start: Date; end: Date }): number {
  const type = link.type ?? 'FS';
  const reached = (type[1] === 'S' ? to.start : to.end).getTime();
  return reached - (type[0] === 'F' ? from.end : from.start).getTime() - (link.lag ?? 0) * 60_000;
}

/** The links a change would break, or make worse when the data already breaks them, with the parameters of their message. */
export function getBrokenLinks(host: CalendarRuleGuardHost, change: CalendarAttemptedChange): { link: CalendarDependency; params: Record<string, string> }[] {
  const links = host.options().dependencies ?? [];
  if (change.id === null || !links.length) return [];
  const cyclic = getCyclic(links);
  const read = (id: string): { title: string; start: Date; end: Date } | null => {
    const event = host.getEvent(id);
    return event && { title: event.title, start: event.start, end: event.renderEnd };
  };
  return links.flatMap((link) => {
    if (cyclic.has(link) || (link.from !== change.id && link.to !== change.id)) return [];
    const from = read(link.from);
    const to = read(link.to);
    if (!from || !to) return [];
    const spare = computeSpare(link, link.from === change.id ? { ...from, start: change.start, end: change.end } : from, link.to === change.id ? { ...to, start: change.start, end: change.end } : to);
    if (spare >= 0 || spare >= computeSpare(link, from, to)) return [];
    const type = link.type ?? 'FS';
    const lag = link.lag ?? 0;
    const wait = lag ? `${formatLength(Math.abs(lag))} ${lag > 0 ? 'after' : 'before'} ` : '';
    return [{ link, params: { predecessor: from.title, successor: to.title, type, lag: String(lag), wait, mine: type[1] === 'S' ? 'start' : 'end', theirs: type[0] === 'F' ? 'ends' : 'starts' } }];
  });
}

/** Reports circles and links to events that are not there, once for each change of the data. */
export function emitLinkProblems(host: CalendarRuleGuardHost, previous: string): string {
  const links = host.options().dependencies ?? [];
  const cyclic = [...getCyclic(links)];
  const missing = host.getEvents(null).length ? links.filter((link) => !host.getEvent(link.from) || !host.getEvent(link.to)) : [];
  const key = JSON.stringify([cyclic, missing]);
  if (key === previous) return key;
  for (const [reason, dependencies] of [['cycle', cyclic], ['missing', missing]] as const) {
    if (!dependencies.length) continue;
    console.warn(`WarCalendar: ${reason === 'cycle' ? 'circular dependencies' : 'dependencies with a missing event'}, not enforced: ${dependencies.map((d) => `${d.from} -> ${d.to}`).join(', ')}.`);
    host.emit('dependencyViolation', { reason, dependencies, change: null } as never);
  }
  return key;
}

/** The nearest block that holds both events, where an arrow scrolls with them. */
function getHolder(a: HTMLElement, b: HTMLElement): HTMLElement | null {
  let holder = a.parentElement;
  while (holder && !(holder.tagName === 'DIV' && holder.contains(b))) holder = holder.parentElement;
  return holder;
}

function renderArrow(link: CalendarDependency, from: HTMLElement, to: HTMLElement, isRtl: boolean): void {
  const holder = getHolder(from, to);
  if (!holder) return;
  if (getComputedStyle(holder).position === 'static') holder.style.position = 'relative';
  const box = holder.getBoundingClientRect();
  const type = link.type ?? 'FS';
  const point = (element: HTMLElement, side: string): { x: number; y: number } => {
    const rect = element.getBoundingClientRect();
    const isLeft = (side === 'S') !== isRtl;
    return { x: (isLeft ? rect.left : rect.right) - box.left + holder.scrollLeft, y: rect.top + rect.height / 2 - box.top + holder.scrollTop };
  };
  const start = point(from, type[0]!);
  const end = point(to, type[1]!);
  const doc = holder.ownerDocument;
  const svg = doc.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'war-calendar__rule-mark war-calendar__dependency');
  svg.setAttribute('aria-hidden', 'true');
  svg.dataset['from'] = link.from;
  svg.dataset['to'] = link.to;
  svg.setAttribute('style', 'position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:4');
  const line = doc.createElementNS(SVG, 'path');
  const bend = ((type[0] === 'F') !== isRtl ? 1 : -1) * 12;
  const enter = ((type[1] === 'S') !== isRtl ? -1 : 1) * 12;
  const head = enter < 0 ? -6 : 6;
  line.setAttribute('d', `M${start.x} ${start.y}C${start.x + bend} ${start.y} ${end.x + enter} ${end.y} ${end.x} ${end.y}M${end.x + head} ${end.y - 4}L${end.x} ${end.y}L${end.x + head} ${end.y + 4}`);
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', 'currentColor');
  line.setAttribute('stroke-width', '1.5');
  svg.append(line);
  holder.append(svg);
}

/** Describes each linked event with its predecessors and successors, and draws the arrows when asked. */
export function renderDependencies(host: CalendarRuleGuardHost): void {
  const root = host.root();
  const links = host.options().dependencies;
  if (!root || !links?.length) return;
  const drawn = new Map<string, HTMLElement>();
  for (const element of root.querySelectorAll<HTMLElement>('[data-event-id]')) {
    const id = element.dataset['eventId']!;
    if (!drawn.has(id)) drawn.set(id, element);
    const list = (ids: string[]): string => ids.map((other) => host.getEvent(other)?.title).filter(Boolean).join(', ');
    const before = list(links.filter((l) => l.to === id).map((l) => l.from));
    const after = list(links.filter((l) => l.from === id).map((l) => l.to));
    const text = [before && `Predecessors: ${before}`, after && `Successors: ${after}`].filter(Boolean).join('. ');
    if (text) setDescription(element, text);
  }
  if (!host.options().showDependencies) return;
  const isRtl = getComputedStyle(root).direction === 'rtl';
  for (const link of links) {
    const from = drawn.get(link.from);
    const to = drawn.get(link.to);
    if (from && to) renderArrow(link, from, to, isRtl);
  }
}

/** Takes the highlight of broken links away. */
function handleLinkReset(root: HTMLElement): void {
  for (const element of root.querySelectorAll<HTMLElement>(`.${VIOLATED}`)) {
    element.classList.remove(VIOLATED);
    element.style.outline = '';
  }
  for (const arrow of root.querySelectorAll<SVGElement>('.war-calendar__dependency[data-violated]')) {
    arrow.removeAttribute('data-violated');
    arrow.firstElementChild?.setAttribute('stroke-width', '1.5');
    arrow.firstElementChild?.removeAttribute('stroke-dasharray');
  }
}

/** Reports and highlights the links a refused change would have broken; returns the timer of the highlight. */
export function emitBrokenLinks(host: CalendarRuleGuardHost, change: CalendarAttemptedChange | null): ReturnType<typeof setTimeout> | undefined {
  const root = host.root();
  const links = change ? getBrokenLinks(host, change).map((broken) => broken.link) : [];
  if (!root || !links.length) return undefined;
  host.emit('dependencyViolation', { reason: 'broken', dependencies: links, change } as never);
  renderBrokenLinks(root, links, change!.id!);
  return setTimeout(() => handleLinkReset(root), host.options().rejectionFeedback?.duration ?? 5000);
}

/** Highlights the links a refused change would have broken: the arrow and the event at its other end. */
function renderBrokenLinks(root: HTMLElement, links: readonly CalendarDependency[], movedId: string): void {
  handleLinkReset(root);
  for (const link of links) {
    const other = link.from === movedId ? link.to : link.from;
    for (const element of root.querySelectorAll<HTMLElement>('[data-event-id]')) {
      if (element.dataset['eventId'] !== other) continue;
      element.classList.add(VIOLATED);
      element.style.outline = '2px dashed currentColor';
    }
    for (const arrow of root.querySelectorAll<SVGElement>('.war-calendar__dependency')) {
      if (arrow.dataset['from'] !== link.from || arrow.dataset['to'] !== link.to) continue;
      arrow.setAttribute('data-violated', '');
      arrow.firstElementChild?.setAttribute('stroke-width', '3');
      arrow.firstElementChild?.setAttribute('stroke-dasharray', '6 3');
    }
  }
}
