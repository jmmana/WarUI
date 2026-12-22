/** Context menu rendering of the pivot grid. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGridCellTarget, WarPivotGridMenuItem } from './pivot-interact.js';

const resolveMenuFlag = (
  v: boolean | ((t: WarPivotGridCellTarget) => boolean) | undefined,
  t: WarPivotGridCellTarget,
  d: boolean,
): boolean => (typeof v === 'function' ? v(t) : (v ?? d));

export interface MenuState {
  target: WarPivotGridCellTarget;
  items: readonly WarPivotGridMenuItem[];
  x: number;
  y: number;
  open: readonly string[];
}

interface MenuHandlers {
  onPick: (item: WarPivotGridMenuItem) => void;
  onOpen: (path: readonly string[]) => void;
}

/** Renders one menu item, with its open submenu. */
function renderMenuItem(
  m: MenuState,
  i: WarPivotGridMenuItem,
  path: readonly string[],
  { onPick, onOpen }: MenuHandlers,
): TemplateResult {
  if (i.separator) return html`<li role="separator"></li>`;
  return html`<li role="none">
    <button
      role="menuitem"
      type="button"
      data-item=${i.id}
      aria-haspopup=${i.children ? 'menu' : nothing}
      aria-expanded=${i.children ? String(m.open.join('/') === [...path, i.id].join('/')) : nothing}
      ?disabled=${resolveMenuFlag(i.disabled, m.target, false)}
      @click=${() => (i.children ? onOpen([...path, i.id]) : onPick(i))}
    >
      ${i.label ?? i.id}
    </button>
    ${
      i.children &&
      m.open.slice(0, path.length + 1).join('/') ===
        [...path, i.id].join('/')
        ? renderMenuList(m, i.children, [...path, i.id], { onPick, onOpen })
        : nothing
    }
  </li>`;
}

/** Renders one menu level. */
function renderMenuList(
  m: MenuState,
  items: readonly WarPivotGridMenuItem[],
  path: readonly string[],
  handlers: MenuHandlers,
): TemplateResult {
  return html`<ul role="menu" class="menu" data-level=${path.length}>
    ${items
      .filter((i) => resolveMenuFlag(i.visible, m.target, true))
      .map((i) => renderMenuItem(m, i, path, handlers))}
  </ul>`;
}

/** Renders the context menu with its nested submenus. */
export function renderMenu(
  m: MenuState,
  onPick: (item: WarPivotGridMenuItem) => void,
  onOpen: (path: readonly string[]) => void,
  onClose: () => void,
): TemplateResult {
  return html`<div
    class="context-menu"
    data-x=${m.x}
    data-y=${m.y}
    @keydown=${(e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    }}
  >
    ${renderMenuList(m, m.items, [], { onPick, onOpen })}
  </div>`;
}
