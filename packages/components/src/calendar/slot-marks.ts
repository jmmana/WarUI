/** Shows slots of a query on the grid (CALE-A15-F19). Downloaded on first use. */
import { resolveLocale } from './month.js';
import { formatText } from './rule-text.js';
import type { CalendarRuleGuardHost, CalendarSlot } from './rule-types.js';
import { getWall } from './time-rules.js';

const MARK = 'war-calendar__cell--slot';
const NOTE = 'war-calendar__slot-note';

/** The cell a time is in: its slot, else its day. */
function getCell(root: HTMLElement, date: Date): HTMLElement | null {
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const at = date.getHours() * 60 + date.getMinutes();
  const slots = [...root.querySelectorAll<HTMLElement>(`.war-calendar__slot[data-date="${iso}"][data-minutes]`)];
  return slots.filter((cell) => Number(cell.dataset['minutes']) <= at).at(-1) ?? root.querySelector<HTMLElement>(`td[data-date="${iso}"]`);
}

/** Says which slot has the focus. */
function renderNote(host: CalendarRuleGuardHost, root: HTMLElement, slot: CalendarSlot): void {
  const note = root.ownerDocument.createElement('span');
  note.className = NOTE;
  note.setAttribute('role', 'status');
  note.style.cssText = 'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  root.append(note);
  const { locale, messages } = host.options();
  const format = (options: Intl.DateTimeFormatOptions, date: Date): string => new Intl.DateTimeFormat(locale ? resolveLocale(locale) : undefined, options).format(date);
  const clock: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
  const start = getWall(host, slot.start);
  const who = host.resources().find((r) => r.id === slot.resourceId);
  const day = format({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }, start);
  const when = `${day} ${format(clock, start)}–${format(clock, getWall(host, slot.end))}${who ? `, ${who.title ?? who.id}` : ''}`;
  note.textContent = formatText(messages, 'free-slot', 'Free slot {when}', { when });
}

/** Outlines the slots; the focused one is named and takes the focus. */
export function renderSlots(host: CalendarRuleGuardHost, slots: readonly CalendarSlot[], focused?: CalendarSlot): void {
  const root = host.root();
  if (!root) return;
  for (const cell of root.querySelectorAll<HTMLElement>(`.${MARK}`)) {
    cell.classList.remove(MARK);
    cell.style.boxShadow = '';
  }
  root.querySelector(`.${NOTE}`)?.remove();
  for (const slot of slots) {
    const cell = getCell(root, getWall(host, slot.start));
    if (!cell) continue;
    cell.classList.add(MARK);
    cell.style.boxShadow = 'inset 0 0 0 2px var(--war-color-primary, Highlight)';
  }
  const cell = focused && getCell(root, getWall(host, focused.start));
  if (!focused || !cell) return;
  renderNote(host, root, focused);
  cell.tabIndex = -1;
  cell.focus();
}
