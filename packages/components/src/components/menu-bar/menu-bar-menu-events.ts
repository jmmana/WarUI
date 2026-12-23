import type { WarMenuBarItem } from './menu-bar-types.js';
import type { MenuBarHost } from './menu-bar-host.js';
import { handleInput } from './menu-bar-gestures.js';

/** Merges the menu defaults with the `menuOptions` and per-call overrides. */
export function resolveMenuOptions(
  host: MenuBarHost,
  item: WarMenuBarItem,
  overrides: Record<string, unknown>,
) {
  return {
    trigger: 'click',
    placement:
      host.orientation === 'vertical' ? 'right-start' : 'bottom-start',
    columns: item.columns ?? 1,
    registerShortcuts: false,
    ...host.menuOptions,
    ...overrides,
  };
}

/** Tracks which menu is open and reports the change. */
export function handleMenuOpenChange(
  host: MenuBarHost,
  item: WarMenuBarItem,
  event: CustomEvent<{ open: boolean }>,
): void {
  const { open } = event.detail;
  if (open) host.opened = item.id;
  else if (host.opened === item.id) host.opened = '';
  host.fire('menu-change', { id: item.id, open });
}

/** Moves the focus after a selection as `focusAfter` asks. */
export function handleMenuAfterClose(host: MenuBarHost, event: CustomEvent<{ reason: string }>): void {
  if (event.detail.reason === 'select' && host.focusAfter === 'previous')
    host.previousFocus?.focus();
  else if (event.detail.reason === 'select' && host.focusAfter === 'none')
    (host.shadowRoot?.activeElement as HTMLElement | null)?.blur();
}

/** Opens the menu on hover, or switches at once when another is open. */
export function handleMenuPointerEnter(
  host: MenuBarHost,
  item: WarMenuBarItem, event: PointerEvent): void {
  handleInput(host, event);
  if (host.getInputMode() === 'touch') return;
  clearTimeout(host.hoverTimer);
  // Once one menu is open, moving to a neighbour switches at once.
  if (host.opened && host.opened !== item.id) void host.openMenu(item.id);
  else if (host.openOn === 'hover' && !host.opened)
    host.hoverTimer = setTimeout(
      () => void host.openMenu(item.id),
      host.openDelay,
    );
}

/** Closes the hover menu after the close delay. */
export function handleMenuPointerLeave(
  host: MenuBarHost,
  item: WarMenuBarItem): void {
  clearTimeout(host.hoverTimer);
  if (host.openOn === 'hover')
    host.hoverTimer = setTimeout(
      () => void host.menuOf(item.id)?.hide('hover'),
      host.closeDelay,
    );
}
