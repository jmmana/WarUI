import type * as MenuPosition from './features/menu-position.js';
import { handleChipCode } from './chip-code.js';
import { isChipDisabled } from './chip-state.js';
import { emitChipInteraction } from './chip-interaction.js';
import type { WarChip } from './war-chip.js';
import type { WarChipHost } from './chip-host.js';

/** Handle a click on the menu button, which may arrive before the menu code. */
export function handleChipMenuToggleRequest(host: WarChipHost): void {
  handleChipCode<typeof MenuPosition>(host, 'menuPosition', 'toggle', (code) =>
    code.handleChipMenuButtonClick(host),
  );
}

/** Handle a key on the menu button, which may arrive before the menu code. */
export function handleChipMenuOpenRequest(
  host: WarChipHost,
  event: KeyboardEvent,
): void {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  // The page must not scroll while the code loads.
  if (!isChipDisabled(host) && !host.isReadonly) event.preventDefault();
  handleChipCode<typeof MenuPosition>(host, 'menuPosition', 'open', (code) =>
    code.handleChipMenuButtonKeydown(host, event),
  );
}

/** Get chip menu button. */
export function getChipMenuButton(host: WarChipHost): HTMLElement | null {
  return (
    host.shadowRoot?.querySelector<HTMLElement>('[part="menu-button"]') ?? null
  );
}

/** Get chip menu items. */
export function getChipMenuItems(host: WarChipHost): HTMLElement[] {
  return [...host.children].filter(
    (item): item is HTMLElement =>
      item instanceof HTMLElement &&
      item.slot === 'menu' &&
      !item.hasAttribute('disabled') &&
      item.getAttribute('aria-disabled') !== 'true',
  );
}

/** Toggle chip menu. */
export function toggleChipMenu(
  host: WarChipHost,
  open: boolean,
  focus: 'first' | 'last' | false = false,
): void {
  if (host.menuOpen === open) return;
  host.menuOpen = open;
  host.emit('menu-toggle', { open });
  if (open) {
    emitChipInteraction(host, 'menu-open');
    void host.updateComplete.then(() => {
      host
        .feature<typeof MenuPosition>('menuPosition')
        ?.positionMenu(host as unknown as WarChip);
      const items = getChipMenuItems(host);
      if (focus !== false)
        (focus === 'last' ? items.at(-1) : items[0])?.focus();
    });
  }
}

/** True for events that come from the actions button or its popup. */
export function isChipMenuEvent(host: WarChipHost, event: Event): boolean {
  return event
    .composedPath()
    .some(
      (node) =>
        node instanceof HTMLElement &&
        (node.getAttribute('part') === 'menu' ||
          node.getAttribute('part') === 'menu-button'),
    );
}

