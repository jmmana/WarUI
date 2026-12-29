import { getBoardText } from './kanban-text.js';
import { setAnnouncement } from './interact-session.js';
import type { KanbanHost } from './kanban-host.js';

const CONTROLS = 'a[href], button, input, select, textarea, [tabindex]';

/** The tab index each control had before its card was entered. */
const previous = new WeakMap<HTMLElement, string | null>();

/** Returns the controls of a card, or those of a column outside its cards. */
function getControls(owner: HTMLElement): HTMLElement[] {
  const isColumn = !owner.matches('.war-kanban-card');
  return Array.from(owner.querySelectorAll<HTMLElement>(CONTROLS)).filter(
    (item) =>
      !item.closest('[hidden]') &&
      !item.hasAttribute('disabled') &&
      !(isColumn && item.closest('.war-kanban-card, .war-kanban-none')),
  );
}

/** The tab index of a card or column before it was entered. */
const own = new WeakMap<HTMLElement, number>();

/** Returns the entered card or column a control belongs to. */
function getOwner(target: HTMLElement): HTMLElement | null {
  return target.closest<HTMLElement>(
    '.war-kanban-card, .war-kanban-column',
  );
}

/** Makes the controls of a card tab stops and focuses the first. */
export function handleEnterCard(host: KanbanHost, card: HTMLElement): void {
  const controls = getControls(card);
  if (!controls.length)
    return setAnnouncement(host, getBoardText(host)('kanbanNoControls'));
  for (const control of controls) {
    previous.set(control, control.getAttribute('tabindex'));
    control.tabIndex = 0;
  }
  own.set(card, card.tabIndex);
  card.tabIndex = -1;
  controls[0]!.focus();
}

/** Gives the controls of a card their earlier tab stops back. */
function applyControlStops(card: HTMLElement): void {
  for (const control of getControls(card)) {
    const value = previous.get(control);
    if (value === undefined) continue;
    previous.delete(control);
    if (value === null) control.removeAttribute('tabindex');
    else control.setAttribute('tabindex', value);
  }
  card.tabIndex = own.get(card) ?? 0;
}

/** Ends the interior mode of a card that focus leaves, however it leaves. */
export function handleInteriorFocusOut(event: FocusEvent): void {
  const target = event.target as HTMLElement;
  const card = getOwner(target);
  if (!card || !previous.has(target)) return;
  if (!card.contains(event.relatedTarget as Node | null))
    applyControlStops(card);
}

/** Handles a key pressed inside an entered card; false when no card was entered. */
export function handleInteriorKey(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement;
  const card = getOwner(target);
  if (!card || card === target || !previous.has(target)) return false;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    applyControlStops(card);
    card.focus();
  } else if (event.key === 'Tab') {
    event.preventDefault();
    const controls = getControls(card);
    const step = event.shiftKey ? -1 : 1;
    const at = controls.indexOf(target) + step;
    controls[(at + controls.length) % controls.length]!.focus();
  }
  return true;
}

/** True while a control of a column or card has a tab stop because it was entered. */
export function isEntered(control: HTMLElement): boolean {
  return previous.has(control);
}
