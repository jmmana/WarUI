import type { CardHost } from './card-host.js';
import { groupOf } from './card-interaction.js';
import { applyContent } from './card-group.js';
import type { WarCard } from './war-card.js';
import { isDevMode, devWarn } from '../../base/dev-warn.js';
import { containsFocus, focusablesIn, slottedIn } from './card-a11y.js';

/** Turns text selection on or off while dragging. */
export function applyUserSelect(host: CardHost, next: boolean): void {
  if (host.readOnly || host.selected === next) return;
  host.selected = next;
  if (
    !host.emit(
      'select-change',
      { selected: next, name: host.name },
      { cancelable: true },
    )
  ) {
    host.selected = !next;
    return;
  }
  if (!host.name) {
    const group = groupOf(host).filter((peer) => peer.selectable);
    host.selectedByUser = true;
    host.announce(
      host.i18n.message('cardSelectedCount', {
        count: group.filter((peer) => peer.selected).length,
        total: group.length,
      }),
    );
  }
}
/** Executes toggleFavourite for WarCard. */
export function toggleFavourite(host: CardHost): void {
  if (host.readOnly || host.disabled) return;
  host.favourited = !host.favourited;
  if (
    !host.emit(
      'favourite-change',
      { favourited: host.favourited },
      { cancelable: true },
    )
  )
    host.favourited = !host.favourited;
}
/** Binds data to the card slots and returns the names it set. */
export function applyContentBinding(
  host: CardHost,
  data: Readonly<Record<string, string | number | undefined>>,
  options: { replay?: boolean } = {},
): string[] {
  const names = applyContent(host as unknown as Record<string, unknown>, data);
  if (options.replay) applyFlash(host, true);
  return names;
}
/** Plays the selection flash on the card. */
export function applyFlash(host: CardHost, replay: boolean): void {
  if (host.isDeterministic) return;
  if (replay) {
    host.removeAttribute('data-updated');
    void host.offsetWidth;
  }
  host.setAttribute('data-updated', '');
  clearTimeout(host.flashTimer);
  host.flashTimer = setTimeout(() => host.removeAttribute('data-updated'), 700);
}
/** Executes runPending for WarCard. */
export async function handlePending<T>(
  host: CardHost,
  task: () => Promise<T>,
): Promise<T> {
  host.pending = true;
  try {
    return await task();
  } finally {
    host.pending = false;
  }
}
/** Executes setHostAttr for WarCard. */
export function setHostAttr(
  host: CardHost,
  name: string,
  value: string | undefined,
): void {
  const mine = host.autoAttrs.get(name);
  const current = host.getAttribute(name);
  if (current !== null && current !== mine) return;
  if (value === undefined) {
    if (mine !== undefined) host.removeAttribute(name);
    host.autoAttrs.delete(name);
    return;
  }
  if (current !== value) host.setAttribute(name, value);
  host.autoAttrs.set(name, value);
}
/** Executes syncHost for WarCard. */
export function syncHost(host: CardHost): void {
  const a = host.hostA11y;
  setHostAttr(host, 'role', a.role);
  const role = host.getAttribute('role');
  const own = !host.autoAttrs.has('role') ? null : role;
  setHostAttr(host, 'aria-pressed', own ? a.pressed : undefined);
  setHostAttr(host, 'aria-checked', own ? a.checked : undefined);
  setHostAttr(host, 'aria-haspopup', own ? a.popup : undefined);
  const named = !!role && role !== 'presentation' && role !== 'none';
  setHostAttr(host, 
    'aria-disabled',
    named && host.disabled ? 'true' : undefined,
  );
  setHostAttr(host, 
    'aria-description',
    named && host.reorderable
      ? host.reorderInstructions || host.i18n.message('cardReorderInstructions')
      : undefined,
  );
  const ref = host.getAttribute('aria-labelledby');
  const refFound = ref
    ? ref
        .split(/\s+/)
        .some((id) => (host.getRootNode() as Document).getElementById?.(id))
    : false;
  const nameless = named && !a.name && !refFound && !hasOwnLabel(host);
  setHostAttr(host, 
    'aria-label',
    named && a.name && !refFound ? a.name : undefined,
  );
  const enabled =
    (host.constructor as unknown as typeof WarCard).development || isDevMode();
  if (named && ref && !refFound && enabled)
    devWarn(
      'war-card',
      `aria-labelledby points to a missing id: ${ref}.`,
      enabled,
    );
  if (nameless && !host.warnedName)
    devWarn(
      'war-card',
      'the card has a role but no accessible name: set label, heading, a header slot or aria-label.',
      enabled,
    );
  host.warnedName = nameless;
}
/** Executes hasOwnLabel for WarCard. */
export function hasOwnLabel(host: CardHost): boolean {
  return (
    host.hasAttribute('aria-label') &&
    host.getAttribute('aria-label') !== host.autoAttrs.get('aria-label')
  );
}
/** Executes focusInside for WarCard. */
export function focusInside(host: CardHost, root: Element): boolean {
  let inside: Element | null | undefined;
  try {
    inside = host.shadowRoot?.activeElement;
  } catch {
    // Some DOM implementations throw while focus sits in a nested shadow tree.
  }
  return (
    containsFocus(root, inside) ||
    containsFocus(root, host.ownerDocument.activeElement)
  );
}
/** Executes focusBody for WarCard. */
export function focusBody(host: CardHost): void {
  const body = host.shadowRoot?.querySelector<HTMLElement>('[part~="body"]');
  if (!body || body.hidden) return;
  const target = focusablesIn([body, ...slottedIn(body)])[0] ?? body;
  host.composition.defer(() => target.focus());
}
/** Moves focus to a safe place when its element disappears. */
export function applyFocusRescue(host: CardHost): void {
  const toggle =
    host.shadowRoot?.querySelector<HTMLElement>('[part~="toggle"]');
  host.composition.defer(() => {
    if (host.restoreFocus && toggle) toggle.focus();
    else if (host.hasAttribute('tabindex')) host.focus();
  });
}
/** Executes syncFocusAfterExpand for WarCard. */
export function syncFocusAfterExpand(host: CardHost): void {
  const intent = host.focusIntent;
  if (host.expanded) {
    if (intent === true) {
      host.focusIntent = undefined;
      if (host.focusOnExpand) focusBody(host);
    }
    return;
  }
  if (intent === false) host.focusIntent = undefined;
  if (host.focusWasInBody) {
    host.focusWasInBody = false;
    applyFocusRescue(host);
  }
}
/** Queues a message for the live region. */
export function emitAnnouncement(host: CardHost, text: string): void {
  if (host.politeness === 'off') return;
  const delay = Math.max(0, Number(host.announceDelay) || 0);
  if (host.announceTimer === undefined || delay === 0) {
    applyAnnouncementWrite(host, text);
    if (delay > 0) host.announceTimer = setTimeout(() => emitAnnouncementQueue(host), delay);
  } else host.pendingAnnouncement = text;
}
/** Writes the queued announcements to the live region. */
export function emitAnnouncementQueue(host: CardHost): void {
  const text = host.pendingAnnouncement;
  host.pendingAnnouncement = undefined;
  if (text === undefined) {
    host.announceTimer = undefined;
    return;
  }
  applyAnnouncementWrite(host, text);
  host.announceTimer = setTimeout(
    () => emitAnnouncementQueue(host),
    Math.max(0, Number(host.announceDelay) || 0),
  );
}
/** Writes one announcement into the live region. */
export function applyAnnouncementWrite(host: CardHost, text: string): void {
  const target = host.liveRegion
    ? (host.getRootNode() as Document).getElementById?.(host.liveRegion)
    : null;
  if (target) {
    target.textContent = text === target.textContent ? `${text}\u200b` : text;
    return;
  }
  host.announcement = text === host.announcement ? `${text}\u200b` : text;
}
