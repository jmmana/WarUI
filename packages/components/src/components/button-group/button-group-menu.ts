import type { ButtonGroupHost } from './button-group-host.js';
import type { WarButtonGroupMenu } from './button-group-types.js';
import { MENU_ITEM } from './button-group-constants.js';
import { computeSplitItems } from './button-group-layout-state.js';

/** Computes getOpenedMenu for WarButtonGroup. */
export function getOpenedMenu(host: ButtonGroupHost): WarButtonGroupMenu | null {
  return host.openMenu;
}
/** Computes getOverflowedButtons for WarButtonGroup. */
export function getOverflowedButtons(
  host: ButtonGroupHost,
): readonly HTMLElement[] {
  return host.buttons().filter((button) => host.overflowed.has(button));
}
/** Executes openMenuSource for WarButtonGroup. */
export function openMenuSource(
  host: ButtonGroupHost,
  source: WarButtonGroupMenu,
): boolean {
  return toggleMenu(host, source, true);
}
/** Executes closeMenu for WarButtonGroup. */
export function closeMenu(host: ButtonGroupHost): void {
  toggleMenu(host, null, false);
}
/** Executes getTrigger for WarButtonGroup. */
export function getTrigger(
  host: ButtonGroupHost,
  kind: WarButtonGroupMenu,
): HTMLElement | null {
  return (
    host.shadowRoot?.querySelector<HTMLElement>(
      `.trigger[data-kind="${kind}"]`,
    ) ?? null
  );
}
/** Executes getPanel for WarButtonGroup. */
export function getPanel(
  host: ButtonGroupHost,
  kind: WarButtonGroupMenu,
): HTMLElement | null {
  return (
    host.shadowRoot?.querySelector<HTMLElement>(
      `[part="panel"][data-kind="${kind}"]`,
    ) ?? null
  );
}
/** Executes getMenuItems for WarButtonGroup. */
export function getMenuItems(
  host: ButtonGroupHost,
  kind: WarButtonGroupMenu,
): HTMLElement[] {
  if (kind === 'overflow') {
    return [
      ...(host
        .panel('overflow')
        ?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
    ];
  }
  if (computeSplitItems(host).length > 0) {
    return [
      ...(host
        .panel('menu')
        ?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
    ].filter((item) => item.getAttribute('aria-disabled') !== 'true');
  }
  const items: HTMLElement[] = [];
  for (const child of host.querySelectorAll<HTMLElement>(
    ':scope > [slot="menu"]',
  )) {
    if (child.matches(MENU_ITEM) && child.getAttribute('role') !== 'menu')
      items.push(child);
    else items.push(...child.querySelectorAll<HTMLElement>(MENU_ITEM));
  }
  return items.filter((item) => item.getAttribute('aria-disabled') !== 'true');
}
/** Executes focusItem for WarButtonGroup. */
export function focusItem(
  host: ButtonGroupHost,
  kind: WarButtonGroupMenu,
  which: 'first' | 'last' | HTMLElement,
): void {
  const items = getMenuItems(host, kind);
  const item =
    typeof which === 'string'
      ? which === 'first'
        ? items[0]
        : items.at(-1)
      : which;
  const target =
    item?.localName === 'war-button'
      ? item.shadowRoot?.querySelector<HTMLElement>('[part="base"]')
      : item;
  target?.focus();
}
/** Executes toggleMenu for WarButtonGroup. */
export function toggleMenu(
  host: ButtonGroupHost,
  kind: WarButtonGroupMenu | null,
  open: boolean,
): boolean {
  const source = kind ?? host.openMenu;
  if (!source) return false;
  if (open && (host.openMenu === source || !host.trigger(source))) {
    return host.openMenu === source;
  }
  if (!open && host.openMenu !== source) return true;
  if (!host.emit('menu-toggle', { open, source }, { cancelable: true }))
    return false;
  host.closeDisposer?.();
  host.closeDisposer = undefined;
  host.openMenu = open ? source : null;
  if (host.hasUpdated) {
    host.announce(
      open
        ? host.localize.message('buttonGroupMenuOpened')
        : host.localize.message('buttonGroupMenuClosed'),
      { level: 'verbose' },
    );
  }
  if (open) {
    const close = (event: Event): void => {
      if (!event.composedPath().includes(host)) host.hideMenu();
    };
    host.ownerDocument.addEventListener('pointerdown', close, true);
    host.closeDisposer = () =>
      host.ownerDocument.removeEventListener('pointerdown', close, true);
  }
  return true;
}
/** Handles handleTriggerClick callback for WarButtonGroup. */
export function handleTriggerClick(host: ButtonGroupHost, event: Event): void {
  const kind = (event.currentTarget as HTMLElement).dataset
    .kind as WarButtonGroupMenu;
  if (host.openMenu === kind) host.hideMenu();
  else {
    host.focusOnOpen = 'first';
    if (!host.showMenu(kind)) host.focusOnOpen = false;
  }
}
/** Handles handleTriggerKey callback for WarButtonGroup. */
export function handleTriggerKey(
  host: ButtonGroupHost,
  event: KeyboardEvent,
): void {
  const kind = (event.currentTarget as HTMLElement).dataset
    .kind as WarButtonGroupMenu;
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  if (host.openMenu === kind)
    focusItem(host, kind, event.key === 'ArrowDown' ? 'first' : 'last');
  else {
    host.focusOnOpen = event.key === 'ArrowDown' ? 'first' : 'last';
    if (!host.showMenu(kind)) host.focusOnOpen = false;
  }
}
/** Handles handlePanelKey callback for WarButtonGroup. */
export function handlePanelKey(host: ButtonGroupHost, event: KeyboardEvent): void {
  const kind = host.openMenu;
  if (!kind) return;
  const items = getMenuItems(host, kind);
  const path = event.composedPath();
  const active = path.find((node) => items.includes(node as HTMLElement)) as
    HTMLElement | undefined;
  const onTrigger = path.includes(host.trigger(kind) as EventTarget);
  if (!active && !onTrigger && event.key !== 'Escape' && event.key !== 'Tab')
    return;
  if (!active && onTrigger && event.key !== 'Escape' && event.key !== 'Tab')
    return;
  const at = active ? items.indexOf(active) : -1;
  const move = (target: HTMLElement | undefined): void => {
    event.preventDefault();
    if (target) focusItem(host, kind, target);
  };
  if (event.key === 'ArrowDown') move(items[(at + 1) % items.length]);
  else if (event.key === 'ArrowUp')
    move(items[(at - 1 + items.length) % items.length]);
  else if (event.key === 'Home') move(items[0]);
  else if (event.key === 'End') move(items.at(-1));
  else if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    host.hideMenu();
    host.trigger(kind)?.focus();
  } else if (event.key === 'Tab') host.hideMenu();
}
/** Handles handleFocusOut callback for WarButtonGroup. */
export function handleFocusOut(host: ButtonGroupHost, event: FocusEvent): void {
  const next = event.relatedTarget;
  if (
    host.openMenu &&
    next instanceof Node &&
    !host.contains(next) &&
    !host.shadowRoot?.contains(next)
  ) {
    host.hideMenu();
  }
}
/** Executes applyActivate for WarButtonGroup. */
export function applyActivate(host: ButtonGroupHost, button: HTMLElement): void {
  const blocked =
    button.hasAttribute('disabled') ||
    button.hasAttribute('soft-disabled') ||
    button.hasAttribute('loading');
  if (blocked) return;
  host.hideMenu();
  button.click();
  host.trigger('overflow')?.focus();
}
