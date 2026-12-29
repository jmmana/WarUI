/** The menu of a panel: every layout action without a shortcut to remember. */
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { focusTileById } from './dashboard-keyboard-focus.js';

export interface DashboardMenuEntry {
  id: string;
  label: string;
  isDisabled: boolean;
  run: () => void;
}

const closers = new WeakMap<
  KeyboardContext,
  (shouldRefocus: boolean) => void
>();

/** Closes the open menu; the focus goes back to the panel. */
export function closeMenu(ctx: KeyboardContext, shouldRefocus = true): void {
  closers.get(ctx)?.(shouldRefocus);
}

/** Puts the menu at the panel's corner, flipped when it would leave the window. */
function setPosition(menu: HTMLElement, tile: HTMLElement): void {
  const view = tile.ownerDocument.defaultView;
  const at = tile.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = menu;
  const isPastRight = at.left + width > (view?.innerWidth ?? Infinity);
  const isPastBottom = at.top + height > (view?.innerHeight ?? Infinity);
  menu.style.left = `${Math.max(0, isPastRight ? at.right - width : at.left)}px`;
  menu.style.top = `${Math.max(0, isPastBottom ? at.bottom - height : at.top)}px`;
}

/** Up, Down, Home, End, typing and Escape. */
function handleMenuKey(
  ctx: KeyboardContext,
  event: KeyboardEvent,
  buttons: HTMLElement[],
): void {
  const at = buttons.indexOf(event.target as HTMLElement);
  const { key } = event;
  event.stopPropagation();
  if (key === 'Escape' || key === 'Tab') {
    event.preventDefault();
    closeMenu(ctx);
    return;
  }
  const moves: Record<string, number> = {
    ArrowDown: at + 1,
    ArrowUp: at - 1,
    Home: 0,
    End: buttons.length - 1,
  };
  let next = moves[key];
  if (next === undefined && key.length === 1 && key !== ' ') {
    const order = [...buttons.slice(at + 1), ...buttons.slice(0, at + 1)];
    const hit = order.find((b) =>
      b.textContent?.toLowerCase().startsWith(key.toLowerCase()),
    );
    next = hit ? buttons.indexOf(hit) : undefined;
  }
  if (next === undefined) return;
  event.preventDefault();
  buttons[(next + buttons.length) % buttons.length]?.focus();
}

/** One item of the menu. */
function createItem(
  ctx: KeyboardContext,
  entry: DashboardMenuEntry,
): HTMLButtonElement {
  const button = ctx.element.ownerDocument.createElement('button');
  button.type = 'button';
  button.setAttribute('role', 'menuitem');
  button.tabIndex = -1;
  button.dataset['item'] = entry.id;
  button.textContent = entry.label;
  if (entry.isDisabled) button.setAttribute('aria-disabled', 'true');
  button.addEventListener('click', () => {
    if (entry.isDisabled) return;
    closeMenu(ctx);
    entry.run();
  });
  return button;
}

/** Opens the menu of a panel with these entries. */
export function createMenu(
  ctx: KeyboardContext,
  id: string,
  entries: DashboardMenuEntry[],
): boolean {
  const tile = ctx.getTile(id);
  if (!tile) return false;
  closeMenu(ctx, false);
  const menu = ctx.element.ownerDocument.createElement('div');
  menu.className = 'war-dash__menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-labelledby', `t-${id}`);
  const buttons = entries.map((entry) => createItem(ctx, entry));
  menu.append(...buttons);
  menu.addEventListener('keydown', (e) => handleMenuKey(ctx, e, buttons));
  const handleOutside = (event: Event) => {
    if (!event.composedPath().includes(menu)) closeMenu(ctx, false);
  };
  ctx.element.ownerDocument.addEventListener(
    'pointerdown',
    handleOutside,
    true,
  );
  closers.set(ctx, (shouldRefocus) => {
    closers.delete(ctx);
    ctx.element.ownerDocument.removeEventListener(
      'pointerdown',
      handleOutside,
      true,
    );
    menu.remove();
    if (shouldRefocus) focusTileById(ctx, id);
    ctx.emit('war-panel-menu-close', { id });
  });
  ctx.root.append(menu);
  setPosition(menu, tile);
  buttons[0]?.focus();
  ctx.emit('war-panel-menu-open', { id });
  return true;
}
