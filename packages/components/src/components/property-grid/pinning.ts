/** `sorting.pinned`: the rows that stay on top, and the menu that pins them. */
import { getMenuActions, renderRestoreItems } from './row-reset.js';
import { html, nothing, type TemplateResult } from 'lit';
import { getState } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { PropertyRow, RowOptions } from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The row whose menu is open. */
const menus = new WeakMap<WarPropertyGrid, string>();

/** The pinned names that are here; none when that is every property. */
export function getPinnedKeys(
  { host }: RowOptions,
  top: readonly PropertyRow[],
): ReadonlySet<string> {
  const asked = new Set(host.sorting?.pinned);
  const found = new Set(
    top.map((row) => row.path[0]!).filter((key) => asked.has(key)),
  );
  return found.size < top.length ? found : new Set();
}

/** The groups of the pinned rows, marked, and the others; order is kept. */
export function getPinnedGroups(
  keys: ReadonlySet<string>,
  groups: readonly PropertyRow[][],
): { pinned: PropertyRow[][]; rest: PropertyRow[][] } {
  const pinned: PropertyRow[][] = [];
  const rest: PropertyRow[][] = [];
  for (const group of groups) {
    const [head, ...inner] = group;
    if (keys.has(head!.path[0]!))
      pinned.push([{ ...head!, pinned: true }, ...inner]);
    else rest.push(group);
  }
  return { pinned, rest };
}

/** Pinned rows first. */
export function getPinnedFirst(
  keys: ReadonlySet<string>,
  groups: readonly PropertyRow[][],
): PropertyRow[][] {
  const { pinned, rest } = getPinnedGroups(keys, groups);
  return [...pinned, ...rest];
}

/** True for the rows the user may pin: the properties of the objects. */
const isPinnable = ({ host }: GridContext, row: PropertyRow): boolean =>
  Boolean(host.sorting?.allowUserPinning) && row.path.length === 1;

function closeMenu(context: GridContext, row: PropertyRow): void {
  if (menus.get(context.host) !== row.id) return;
  menus.delete(context.host);
  context.host.requestUpdate();
}

/** Opens the menu of a row; false when the row has none. */
export function openPinMenu(context: GridContext, row: PropertyRow): boolean {
  const { host } = context;
  if (!isPinnable(context, row) && !getMenuActions(context, row).length)
    return false;
  menus.set(host, row.id);
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.shadowRoot?.querySelector<HTMLElement>('[role="menuitem"]')?.focus(),
  );
  return true;
}

/** Pins or unpins, says so and gives the focus back to the row. */
function applyPin(context: GridContext, row: PropertyRow): void {
  const { host } = context;
  const key = row.path[0]!;
  const before = host.sorting?.pinned ?? [];
  const pinned = !before.includes(key);
  const next = pinned ? [...before, key] : before.filter((one) => one !== key);
  host.sorting = { ...host.sorting, pinned: next };
  menus.delete(host);
  getState(host).pendingFocus = getState(host).active = row.id;
  host.requestUpdate();
  context.emit('pin-change', { key, pinned });
}

/** Arrows move between the items. */
function handleMenuArrow(event: KeyboardEvent): void {
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  event.stopPropagation();
  const menu = event.currentTarget as Element;
  const items = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
  const at = items.indexOf(event.target as HTMLElement);
  items[(at + step + items.length) % items.length]?.focus();
}

/** Tab goes on from the row, so the focus is not lost with the menu. */
function handleMenuKeys(event: KeyboardEvent): void {
  handleMenuArrow(event);
  if (event.key !== 'Tab') return;
  const menu = event.currentTarget as Element;
  menu.closest<HTMLElement>('[data-row]')?.focus();
}

/**
 * Safari on macOS gives a pressed button no focus: the row would take it and
 * close the menu before the click.
 */
const handleMenuPress = (event: Event): void => event.preventDefault();

/** Pins or unpins the row. */
function renderPinItem(context: GridContext, row: PropertyRow) {
  const on = context.host.sorting?.pinned?.includes(row.path[0]!);
  return html`<button
    type="button"
    role="menuitem"
    part="pin"
    @click=${() => applyPin(context, row)}
  >
    ${context.text(on ? 'propertyGridUnpin' : 'propertyGridPin')}
  </button>`;
}

/** The menu under a row, while it is open. */
export function renderPinMenu(
  context: GridContext,
  row: PropertyRow,
): TemplateResult | typeof nothing {
  if (menus.get(context.host) !== row.id) return nothing;
  return html`<div
    class="menu"
    role="menu"
    aria-label=${row.label}
    @mousedown=${handleMenuPress}
    @focusout=${() => closeMenu(context, row)}
    @keydown=${handleMenuKeys}
  >
    ${isPinnable(context, row) ? renderPinItem(context, row) : nothing}
    ${renderRestoreItems(context, row, () => menus.delete(context.host))}
  </div>`;
}
