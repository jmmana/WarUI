import type * as MenuPosition from './features/menu-position.js';
import { isChipDisabled } from './chip-state.js';
import { emitChipInteraction } from './chip-interaction.js';
import type { WarChip } from './war-chip.js';
import type { WarChipHost } from './chip-host.js';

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

/** Handle chip outside click. */
export function handleChipOutsideClick(host: WarChipHost, event: Event): void {
  if (!event.composedPath().includes(host)) toggleChipMenu(host, false);
}

/** Handle chip menu button click. */
export function handleChipMenuButtonClick(host: WarChipHost): void {
  if (isChipDisabled(host) || host.isReadonly) return;
  toggleChipMenu(host, !host.menuOpen, 'first');
}

/** Handle chip menu button keydown. */
export function handleChipMenuButtonKeydown(
  host: WarChipHost,
  event: KeyboardEvent,
): void {
  if (isChipDisabled(host) || host.isReadonly) return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    toggleChipMenu(host, true, event.key === 'ArrowUp' ? 'last' : 'first');
  }
}

/** Listens on the host: slotted items are light DOM children, so the events reach it in every engine. */
export function handleChipMenuKeydown(
  host: WarChipHost,
  event: KeyboardEvent,
): void {
  const items = getChipMenuItems(host);
  const path = event.composedPath();
  const current = items.findIndex((item) => path.includes(item));
  if (!host.menuOpen || current < 0) return;
  if (event.key === 'Escape' || event.key === 'Tab') {
    if (event.key === 'Escape') event.preventDefault();
    toggleChipMenu(host, false);
    if (event.key === 'Escape') getChipMenuButton(host)?.focus();
    return;
  }
  let next: number;
  if (event.key === 'ArrowDown') next = (current + 1) % items.length;
  else if (event.key === 'ArrowUp')
    next = (current <= 0 ? items.length : current) - 1;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else return;
  event.preventDefault();
  items[next]?.focus();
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

/** Handle chip menu click. */
export function handleChipMenuClick(
  host: WarChipHost,
  event: MouseEvent,
): void {
  const item = getChipMenuItems(host).find((candidate) =>
    event.composedPath().includes(candidate),
  );
  if (!item) return;
  const action =
    item.dataset.action ??
    item.getAttribute('value') ??
    (item.textContent?.trim() || '');
  host.emit('menu-select', {
    action,
    value: host.resolvedValue,
    data: host.data,
  });
  emitChipInteraction(host, 'menu-select');
  toggleChipMenu(host, false);
  getChipMenuButton(host)?.focus();
}
