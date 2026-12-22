import { matchesShortcut } from '../dropdown/dropdown-model.js';
import type { MenuBarHost } from './menu-bar-host.js';

/** Moves the focus along the bar, taking an open menu with it. */
function focusStep(host: MenuBarHost, by: number, absolute?: number): void {
  const triggers = host.triggers();
  if (!triggers.length) return;
  const index = triggers.findIndex((t) => t.dataset.top === host.focused);
  const next =
    triggers[
      absolute ?? (Math.max(0, index) + by + triggers.length) % triggers.length
    ]!;
  const wasOpen = !!host.opened;
  host.focused = next.dataset.top!;
  if (wasOpen) {
    void host.menuOf(host.opened)?.hide('group');
    if (host.menuOf(host.focused)) {
      void host.openMenu(host.focused);
      return;
    }
  }
  next.focus();
}

/** Handles keyboard navigation of the menu bar; cancels handled keys. */
export function handleKey(host: MenuBarHost, event: KeyboardEvent): void {
  if (event.defaultPrevented) return;
  const vertical = host.orientation === 'vertical';
  const rtl = host.direction === 'rtl';
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const into = vertical ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
  const onTop = (event.composedPath()[0] as Element).matches?.('[data-top]');
  if (event.key === next) focusStep(host, 1);
  else if (event.key === previous) focusStep(host, -1);
  else if (onTop && event.key === 'Home') focusStep(host, 0, 0);
  else if (onTop && event.key === 'End')
    focusStep(host, 0, host.triggers().length - 1);
  else if (onTop && event.key === into && host.menuOf(host.focused))
    void host.openMenu(host.focused);
  else if (onTop && event.key.length === 1 && event.key !== ' ') {
    const letter = event.key.toLowerCase();
    const triggers = host.triggers();
    const from = triggers.findIndex((t) => t.dataset.top === host.focused);
    const order = [...triggers.slice(from + 1), ...triggers.slice(0, from + 1)];
    const found = order.find((t) =>
      t.dataset.label!.toLowerCase().startsWith(letter),
    );
    if (!found) return;
    host.focused = found.dataset.top!;
    found.focus();
  } else return;
  event.preventDefault();
}

/** Hands the pressed combination to the pending `recordShortcut()`. */
function handleRecordedKey(host: MenuBarHost, event: KeyboardEvent): void {
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return;
  event.preventDefault();
  const done = host.recording!;
  host.recording = undefined;
  done(
    [
      (host.mac ? event.metaKey : event.ctrlKey) && 'mod',
      event.altKey && 'alt',
      event.shiftKey && 'shift',
      event.key.toLowerCase(),
    ]
      .filter(Boolean)
      .join('+'),
  );
  return;
}

/** Alt plus a letter opens or runs the top-level item with that access key. */
function openByAccessKey(host: MenuBarHost, event: KeyboardEvent): boolean {
  const letter = event.code.replace(/^Key/, '').toLowerCase();
  const found = host
    .walk()
    .find(
      ({ item, trail }) =>
        !trail.length && item.accessKey?.toLowerCase() === letter,
    )?.item;
  if (!found) return false;
  event.preventDefault();
  host.focused = found.id;
  if (found.children) void host.openMenu(found.id);
  else host.execute(found.id);
  return true;
}

/** Recording, activation key, access keys and shortcuts anywhere on the page. */
export function handleGlobalKey(host: MenuBarHost, event: KeyboardEvent): void {
  if (host.recording) return handleRecordedKey(host, event);
  if (host.disabled || event.defaultPrevented) return;
  if (host.activationKey && event.key === host.activationKey) {
    event.preventDefault();
    host.previousFocus = host.ownerDocument.activeElement as HTMLElement;
    host.focus();
    return;
  }
  if (
    event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    openByAccessKey(host, event)
  )
    return;
  if (!host.registerShortcuts) return;
  const match = host
    .walk()
    .find(
      ({ item }) =>
        item.shortcut && matchesShortcut(event, item.shortcut, host.mac),
    )?.item;
  if (match && host.execute(match.id)) event.preventDefault();
}
