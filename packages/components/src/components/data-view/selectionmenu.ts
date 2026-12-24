import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';
import {
  commitSelection,
  isSelectable,
  normalizeMode,
  type WarDataViewSelectionOptions,
} from './selection.js';

type Key = string | number;

export interface WarDataViewContextMenuItem {
  id: string;
  label: string;
  /** Disabled when more than one item is targeted. */
  singleOnly?: boolean;
}

declare module './selection.js' {
  interface WarDataViewSelectionOptions {
    contextMenuItems?: WarDataViewContextMenuItem[];
    contextMenuTargetPolicy?: 'selection-if-included' | 'always-target';
    /** Append the bulk actions to the menu. */
    reuseBulkActions?: boolean;
    onContextMenu?: (id: string, keys: Key[]) => void;
    /** Also suppress the native menu on empty space. */
    contextMenuOnEmpty?: boolean;
  }
}

interface MenuHost extends HTMLElement {
  selectedKeys: Key[];
  selectionMode: string;
  selectionOptions?: WarDataViewSelectionOptions;
  getItemByKey?(key: Key): unknown;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

interface Menu {
  keys: Key[];
  anchor: Key;
  x: number;
  y: number;
}
const menus = new WeakMap<object, Menu>();
export const contextMenuOf = (host: object): Readonly<Menu> | undefined =>
  menus.get(host);

const rowOf = (host: MenuHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  ) ?? null;

/** Opens the menu for a key, applying the target policy. */
export function openContextMenu(
  host: MenuHost,
  key: Key,
  x: number,
  y: number,
): string[] | Key[] {
  const options = host.selectionOptions;
  const item = host.getItemByKey?.(key);
  if (options?.isItemDisabled?.(item, key)) return [];
  const always = options?.contextMenuTargetPolicy === 'always-target';
  let keys: Key[];
  if (always) keys = [key];
  else if (host.selectedKeys.includes(key)) keys = [...host.selectedKeys];
  else {
    keys = [key];
    if (
      normalizeMode(host.selectionMode) !== 'none' &&
      isSelectable(host as never, key)
    )
      commitSelection(host as never, [key], 'pointer', 'context-menu');
  }
  menus.set(host, { keys, anchor: key, x, y });
  host.emit('context-menu-open', { keys });
  host.requestUpdate();
  return keys;
}

export function closeContextMenu(host: MenuHost, restoreFocus = true): void {
  const menu = menus.get(host);
  if (!menu) return;
  menus.delete(host);
  host.requestUpdate();
  if (restoreFocus) rowOf(host, menu.anchor)?.focus();
}

/** Native contextmenu on a row: opens ours and suppresses the browser menu. */
export function onRowContextMenu(
  host: MenuHost,
  key: Key,
  event: MouseEvent,
): void {
  const options = host.selectionOptions;
  if (!options?.contextMenuItems?.length && !options?.reuseBulkActions) return;
  event.preventDefault();
  openContextMenu(host, key, event.clientX, event.clientY);
}

/** Shift+F10 / ContextMenu key: opens at the focused row. */
export function keyboardContextMenu(
  host: MenuHost,
  event: KeyboardEvent,
  key: Key,
): boolean {
  if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10'))
    return false;
  if (!host.selectionOptions?.contextMenuItems?.length) return false;
  event.preventDefault();
  const rect = rowOf(host, key)?.getBoundingClientRect();
  openContextMenu(host, key, rect?.left ?? 0, rect?.bottom ?? 0);
  return true;
}

/** Escape closes only the menu. */
export function menuEscape(host: MenuHost): boolean {
  if (!menus.has(host)) return false;
  closeContextMenu(host);
  return true;
}

/** Positions the open menu inside the viewport, flipping when it overflows. */
export function positionMenu(host: MenuHost): void {
  const menu = menus.get(host);
  const element = host.shadowRoot?.querySelector<HTMLElement>(
    '[part="context-menu"]',
  );
  if (!menu || !element) return;
  const rect = element.getBoundingClientRect();
  const left =
    menu.x + rect.width > window.innerWidth
      ? Math.max(0, menu.x - rect.width)
      : menu.x;
  const top =
    menu.y + rect.height > window.innerHeight
      ? Math.max(0, menu.y - rect.height)
      : menu.y;
  element.style.setProperty('inset-inline-start', `${left}px`);
  element.style.setProperty('inset-block-start', `${top}px`);
  if (!element.contains(host.shadowRoot?.activeElement ?? null))
    element.querySelector<HTMLElement>('button:not([disabled])')?.focus();
}

/** Over the list, at the pointer or the item it was opened from. */
const MENU_STYLE =
  'position:fixed;z-index:10;display:grid;background:var(--war-color-surface,Canvas);border:1px solid var(--war-color-border,currentColor)';

/** The open context menu of the selection; nothing while it is closed. */
export function renderContextMenu(
  host: MenuHost,
): TemplateResult | typeof nothing {
  const menu = menus.get(host);
  const options = host.selectionOptions;
  if (!menu || !options) return nothing;
  const count = menu.keys.length;
  const items: WarDataViewContextMenuItem[] = [
    ...(options.contextMenuItems ?? []),
    ...(options.reuseBulkActions
      ? (options.bulkActions ?? []).map((action) => ({
          id: action.id,
          label: action.label,
        }))
      : []),
  ];
  const title = `Actions for ${count} ${count === 1 ? 'item' : 'items'}`;
  return html`<div
    role="menu"
    part="context-menu"
    style=${MENU_STYLE}
    aria-label=${title}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeContextMenu(host);
      }
    }}
  >
    <div role="presentation" part="context-menu-title">${title}</div>
    ${items.map((entry) => {
      const disabled = Boolean(entry.singleOnly) && count > 1;
      return html`<button
        type="button"
        role="menuitem"
        data-id=${entry.id}
        ?disabled=${disabled}
        aria-label=${`${entry.label} (${count})`}
        @click=${() => {
          options.onContextMenu?.(entry.id, menu.keys);
          host.emit('context-menu-action', { id: entry.id, keys: menu.keys });
          closeContextMenu(host);
        }}
      >
        ${entry.label}
      </button>`;
    })}
  </div>`;
}

registerDataViewFeatures({
  onRowContextMenu: onRowContextMenu,
  keyboardContextMenu: keyboardContextMenu,
  menuEscape: menuEscape,
  renderContextMenu: renderContextMenu,
  positionMenu: positionMenu,
  closeContextMenu: closeContextMenu,
});
