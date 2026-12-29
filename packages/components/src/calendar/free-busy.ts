/** A strip per resource with busy, tentative, free and unavailable time, without the events (CALE-A15-F17). */
import type { EventApi } from './events.js';
import { resolveLocale } from './month.js';
import type { CalendarResource } from './resources.js';
import { formatText } from './rule-text.js';
import type { CalendarFreeBusyBlock, CalendarRuleGuardHost } from './rule-types.js';
import { getBlackouts, getWall, isAvailable } from './time-rules.js';

type State = CalendarFreeBusyBlock['state'];

interface Span {
  from: number;
  to: number;
  state: State;
  title: string;
}

const LABELS: Readonly<Record<State, string>> = { busy: 'Busy', tentative: 'Tentative', free: 'Free', unavailable: 'Unavailable' };
/** The name of a state, from `messages['free-busy-…']` or in English. */
const getLabel = (host: CalendarRuleGuardHost, state: State): string => formatText(host.options().messages, `free-busy-${state}`, LABELS[state]);
/** Where two states share a time the later one wins. */
const RANK: readonly State[] = ['free', 'tentative', 'busy', 'unavailable'];
const PATTERNS: Readonly<Record<State, string>> = {
  busy: 'border:1px solid currentColor;background:repeating-linear-gradient(45deg, color-mix(in srgb, currentColor 55%, transparent) 0 4px, color-mix(in srgb, currentColor 30%, transparent) 4px 8px)',
  tentative: 'border:1px dashed currentColor;background:repeating-linear-gradient(90deg, color-mix(in srgb, currentColor 30%, transparent) 0 3px, transparent 3px 8px)',
  free: 'border:1px dotted currentColor',
  unavailable: 'border:1px solid currentColor;background:repeating-linear-gradient(45deg, transparent 0 3px, color-mix(in srgb, currentColor 40%, transparent) 3px 4px), repeating-linear-gradient(-45deg, transparent 0 3px, color-mix(in srgb, currentColor 40%, transparent) 3px 4px)',
};
const DAY_END = 1440;
/** Minutes of the steps availability is read in. */
const PRECISION = 15;
let count = 0;

function getStateOf(event: EventApi): State {
  const status = event.extendedProps['status'];
  if (status === 'tentative') return 'tentative';
  if (status === 'free' || status === 'cancelled') return 'free';
  return status === 'unavailable' || status === 'out-of-office' ? 'unavailable' : 'busy';
}

/** The visible days, from the date columns or cells of the grid. */
function getDays(body: HTMLElement): Date[] {
  const isos = new Set([...body.querySelectorAll<HTMLElement>('[data-date]')].map((cell) => cell.dataset['date']!));
  return [...isos].sort().map((iso) => {
    const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
    return new Date(year, month - 1, day);
  });
}

/** The hours a resource is closed on one day. */
function getClosedSpans(resource: CalendarResource | null, day: Date): Span[] {
  const spans: Span[] = [];
  const availability = resource?.availability;
  const at = (minutes: number): Date => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
  for (let from = 0; availability && from < DAY_END; from += PRECISION) {
    if (!isAvailable(availability, at(from), at(from + PRECISION))) spans.push({ from, to: from + PRECISION, state: 'unavailable', title: '' });
  }
  return spans;
}

/** What takes time on one day: the given blocks or the events, then closed hours and blackouts. */
function getSpans(host: CalendarRuleGuardHost, resource: CalendarResource | null, day: Date): { spans: Span[]; isKnown: boolean } {
  const given = host.options().freeBusyData;
  const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  // Wide enough for any zone: the minutes are cut to the day afterwards.
  const range = { start: new Date(day.getTime() - 2 * 86_400_000), end: new Date(next.getTime() + 2 * 86_400_000) };
  const minutesOf = (date: Date): number => Math.round((getWall(host, date).getTime() - day.getTime()) / 60_000);
  const isMine = (ids: readonly string[]): boolean => !resource || ids.includes(resource.id);
  const spans: Span[] = given
    ? given.filter((b) => isMine([b.resourceId])).map((b) => ({ from: minutesOf(new Date(b.start)), to: minutesOf(new Date(b.end)), state: b.state, title: '' }))
    : host.getEvents(range).filter((e) => isMine(e.resourceIds)).map((e) => ({ from: minutesOf(e.start), to: minutesOf(e.renderEnd), state: getStateOf(e), title: e.title }));
  const isKnown = !given || (resource ? given.some((b) => b.resourceId === resource.id) : given.length > 0);
  for (const blackout of getBlackouts(host, range)) {
    if (!blackout.resourceIds || isMine(blackout.resourceIds)) spans.push({ from: minutesOf(blackout.start), to: minutesOf(blackout.end), state: 'unavailable', title: '' });
  }
  spans.push(...getClosedSpans(resource, day));
  return { spans: spans.filter((s) => s.to > 0 && s.from < DAY_END), isKnown };
}

/** The day cut where anything starts or ends, equal neighbours joined; titles only with `isFull`. */
function getSegments(spans: readonly Span[], isFull: boolean): Span[] {
  const cuts = [...new Set([0, DAY_END, ...spans.flatMap((s) => [s.from, s.to])])].filter((m) => m >= 0 && m <= DAY_END).sort((a, b) => a - b);
  const out: Span[] = [];
  for (let i = 1; i < cuts.length; i++) {
    const from = cuts[i - 1]!;
    const to = cuts[i]!;
    const here = spans.filter((s) => s.from < to && s.to > from);
    const state = here.reduce<State>((best, s) => (RANK.indexOf(s.state) > RANK.indexOf(best) ? s.state : best), 'free');
    const title = isFull ? here.filter((s) => s.state === state).map((s) => s.title).filter(Boolean).join(', ') : '';
    const last = out.at(-1);
    if (last && last.state === state && last.title === title) last.to = to;
    else out.push({ from, to, state, title });
  }
  return out;
}

const formatMinutes = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

function createElement(doc: Document, tag: string, name: string, text = ''): HTMLElement {
  const element = doc.createElement(tag);
  element.className = `war-calendar__freebusy${name}`;
  element.textContent = text;
  return element;
}

/** The strip of one resource on one day. */
function createStrip(host: CalendarRuleGuardHost, doc: Document, resource: CalendarResource | null, day: Date, dayName: string): HTMLElement {
  const row = createElement(doc, 'div', '-day');
  row.style.cssText = 'display:flex;gap:0.5rem;align-items:center;margin-block-end:0.25rem';
  row.append(createElement(doc, 'span', '-date', dayName));
  const strip = createElement(doc, 'div', '-strip');
  strip.style.cssText = 'display:flex;flex:1;min-inline-size:0;min-block-size:1.5rem';
  const { spans, isKnown } = getSpans(host, resource, day);
  const who = resource ? `${resource.title ?? resource.id}, ` : '';
  const segments = isKnown ? getSegments(spans, host.options().freeBusy?.privacy !== 'busy-only') : [];
  if (!isKnown) strip.textContent = formatText(host.options().messages, 'free-busy-no-information', 'No information');
  for (const { from, to, state, title } of segments) {
    const block = createElement(doc, 'span', `-block war-calendar__freebusy-block--${state}`, title);
    block.setAttribute('role', 'img');
    block.setAttribute('aria-label', `${who}${dayName}, ${getLabel(host, state)} ${formatMinutes(from)}–${formatMinutes(to)}${title ? `: ${title}` : ''}`);
    block.style.cssText = `${PATTERNS[state]};flex:${to - from} 0 0;min-inline-size:4px;overflow:hidden;white-space:nowrap;font-size:0.75rem`;
    strip.append(block);
  }
  row.append(strip);
  return row;
}

function createLegend(host: CalendarRuleGuardHost, doc: Document): HTMLElement {
  const legend = createElement(doc, 'ul', '-legend');
  legend.id = `war-calendar-freebusy-${++count}`;
  legend.setAttribute('aria-label', formatText(host.options().messages, 'free-busy-legend', 'Legend'));
  legend.style.cssText = 'display:flex;gap:1rem;list-style:none;padding:0';
  for (const state of RANK) {
    const item = createElement(doc, 'li', '-key');
    const swatch = createElement(doc, 'span', `-swatch war-calendar__freebusy-block--${state}`);
    swatch.setAttribute('aria-hidden', 'true');
    swatch.style.cssText = `${PATTERNS[state]};display:inline-block;inline-size:1.5rem;block-size:0.75rem;margin-inline-end:0.25rem`;
    item.append(swatch, getLabel(host, state));
    legend.append(item);
  }
  return legend;
}

/** Draws the strips and their legend in place of the grid, or takes them away. */
export function renderFreeBusy(host: CalendarRuleGuardHost): void {
  const root = host.root();
  const body = root?.querySelector<HTMLElement>('.war-calendar__body');
  if (!root || !body) return;
  const previous = root.querySelector('.war-calendar__freebusy');
  const o = host.options();
  if (previous) body.style.display = '';
  previous?.remove();
  if (!o.freeBusy?.enabled) return;
  const days = getDays(body);
  body.style.display = 'none';
  const doc = root.ownerDocument;
  const panel = createElement(doc, 'div', '');
  panel.style.cssText = 'overflow:auto;flex:1;min-block-size:0';
  const legend = createLegend(host, doc);
  panel.append(legend);
  const format = new Intl.DateTimeFormat(o.locale ? resolveLocale(o.locale) : undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const resources = host.resources();
  for (const resource of resources.length ? resources : [null]) {
    const group = createElement(doc, 'section', '-resource');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', resource?.title ?? resource?.id ?? formatText(o.messages, 'free-busy-calendar', 'Calendar'));
    group.setAttribute('aria-describedby', legend.id);
    if (resource) group.append(createElement(doc, 'strong', '-name', resource.title ?? resource.id));
    for (const day of days) group.append(createStrip(host, doc, resource, day, format.format(day)));
    panel.append(group);
  }
  body.after(panel);
}
