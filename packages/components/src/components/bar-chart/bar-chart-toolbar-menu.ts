import { html, nothing, type TemplateResult } from 'lit';

import { TOOL_KEYS } from './bar-chart-toolbar-words.js';
import type { Menu } from './bar-chart-toolbar-words.js';
import type {
  WarBarChartMenuItem,
  WarBarChartMenuTarget,
} from './bar-chart-toolbar-types.js';
import type { ToolbarController } from './bar-chart-toolbar.js';

/** Gets the built-in context menu items for a target. */
export function getDefaultMenuItems(
  c: ToolbarController,
  target: WarBarChartMenuTarget,
): WarBarChartMenuItem[] {
  const entry = (id: string, label: string): WarBarChartMenuItem => ({
    id,
    label,
    disabled: c.disabled({ id, ...c.host.toolState[id] }),
    action: () => void c.run(id, 'contextMenu'),
  });
  return [
    entry('reset', c.word('reset')),
    entry('orientation', c.label({ id: 'orientation' })),
    {
      ...entry('dataTable', c.word('dataTable')),
      checked: c.host.showDataTable,
    },
    {
      id: 'export',
      label: c.word('export'),
      disabled: c.host.toolState.export?.disabled,
      children: c.formats.map((format) => ({
        id: format,
        label: format.toUpperCase(),
        action: () => void c.run('export', 'contextMenu', format),
      })),
    },
    ...(target.type === 'bar'
      ? [
          {
            id: 'copy-value',
            label: `Copy ${target.value}`,
            action: () =>
              void navigator.clipboard?.writeText(String(target.value)),
          },
        ]
      : []),
  ];
}

/** Opens a menu at its position. */
export function openToolbarMenu(
  c: ToolbarController,
  menu: Menu,
  opener?: HTMLElement,
): void {
  c.menu = menu;
  c.opener = opener;
  c.host.requestUpdate();
  document.addEventListener('pointerdown', c.outside, true);
  c.host.emit('context-menu-open', { target: menu.target });
  void c.host.updateComplete.then(() =>
    c.host.renderRoot
      .querySelector<HTMLElement>('.war-menu [role^=menuitem]')
      ?.focus(),
  );
}

/** Closes the open menu. */
export function closeToolbarMenu(c: ToolbarController, refocus = true): void {
  if (!c.menu && !c.help) return;
  c.menu = undefined;
  c.help = false;
  document.removeEventListener('pointerdown', c.outside, true);
  c.host.requestUpdate();
  c.host.emit('context-menu-close', {});
  if (refocus) c.opener?.focus();
}

/** Resolves what the pointer path points at. */
export function resolveMenuTarget(
  c: ToolbarController,
  path: EventTarget[],
): WarBarChartMenuTarget {
  for (const node of path) {
    const element = node as Element;
    if (element === c.host) break;
    const part = element.getAttribute?.('part') ?? '';
    if (part.split(' ').includes('bar'))
      return (
        c.host.describeBar(element.getAttribute('data-id') ?? '') ?? {
          type: 'background',
        }
      );
    if (part === 'tick') return { type: 'axis' };
    if (part.includes('legend')) return { type: 'legend' };
  }
  return { type: 'background' };
}

/** Opens the context menu for a pointer path. */
export function openContextMenu(
  c: ToolbarController,
  x: number,
  y: number,
  path: EventTarget[],
): boolean {
  const options = c.host.contextMenu;
  if (!options || (options !== true && options.enabled === false)) return false;
  const target = c.targetOf(path);
  const custom = options === true ? undefined : options.items;
  const items =
    typeof custom === 'function'
      ? custom(target)
      : (custom ?? c.defaultItems(target));
  const box = c.host.getBoundingClientRect();
  c.open(
    {
      x: x - box.left,
      y: y - box.top,
      items,
      target,
      title:
        target.type === 'bar'
          ? `${target.category} · ${target.series} · ${target.value}`
          : '',
      from: 'context',
    },
    path[0] as HTMLElement,
  );
  return true;
}

/** Handles keyboard navigation inside the menu. */
export function handleMenuKey(
  c: ToolbarController,
  event: KeyboardEvent,
): void {
  const node = event.target as HTMLElement;
  const list = [
    ...node
      .closest('[role=menu]')!
      .querySelectorAll<HTMLElement>(':scope > [role^=menuitem]'),
  ];
  const at = list.indexOf(node);
  if (event.key === 'ArrowDown') list[(at + 1) % list.length]?.focus();
  else if (event.key === 'ArrowUp')
    list[(at - 1 + list.length) % list.length]?.focus();
  else if (event.key === 'ArrowRight' && node.ariaHasPopup) node.click();
  else if (event.key === 'Escape' || event.key === 'ArrowLeft') c.close();
  else return;
  event.preventDefault();
  event.stopPropagation();
}

/** Runs a clicked menu item, or opens and focuses its submenu. */
function handleMenuItem(c: ToolbarController, item: WarBarChartMenuItem): void {
  const menu = c.menu!;
  if (item.children) {
    menu.open = item.id;
    c.host.requestUpdate();
    void c.host.updateComplete.then(() =>
      c.host.renderRoot
        .querySelector<HTMLElement>('.submenu [role^=menuitem]')
        ?.focus(),
    );
    return;
  }
  c.close();
  item.action?.(menu.target);
  c.host.emit('context-menu-action', {
    id: item.id,
    target: menu.target,
  });
}

/** Renders the items of a menu. */
export function renderMenuList(
  c: ToolbarController,
  items: WarBarChartMenuItem[],
): TemplateResult {
  return html`${items.map(
    (item) =>
      html`<button
          type="button"
          role=${item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
          tabindex="-1"
          data-item=${item.id}
          aria-checked=${item.checked ?? nothing}
          aria-haspopup=${item.children ? 'true' : nothing}
          aria-expanded=${item.children ? c.menu?.open === item.id : nothing}
          ?disabled=${item.disabled}
          @pointerenter=${() => {
            if (!item.children || !c.menu) return;
            c.menu.open = item.id;
            c.host.requestUpdate();
          }}
          @click=${() => handleMenuItem(c, item)}
        >
          <span aria-hidden="true"
            >${item.checked ? '✓' : (item.icon ?? '')}</span
          >
          <span>${item.label}</span>
          <kbd>${item.shortcut ?? (item.children ? '▸' : '')}</kbd>
        </button>
        ${
          item.children && c.menu?.open === item.id
            ? html`<div class="submenu" role="menu" aria-label=${item.label}>
                ${c.list(item.children)}
              </div>`
            : nothing
        }`,
  )}`;
}

/** Context menu and shortcut list, drawn over the chart. */
export function renderMenuOverlay(c: ToolbarController) {
  const menu = c.menu;
  const shortcuts = c.options.shortcuts;
  return html`${
    menu
      ? html`<div
          part="context-menu"
          class="war-menu"
          role="menu"
          aria-label=${menu.title || c.word('menu')}
          style="left:${menu.x}px;top:${menu.y}px"
          @keydown=${(event: KeyboardEvent) => c.menuKey(event)}
        >
          ${menu.title ? html`<strong>${menu.title}</strong>` : nothing}
          ${c.list(menu.items)}
        </div>`
      : nothing
  }
  ${
    c.help && shortcuts
      ? html`<dl class="war-menu help" aria-label=${c.word('shortcuts')}>
          ${Object.entries({
            ...TOOL_KEYS,
            ...(shortcuts === true ? {} : shortcuts.map),
          }).map(
            ([id, key]) =>
              html`<dt><kbd>${key}</kbd></dt>
                <dd>${c.label({ id })}</dd>`,
          )}
        </dl>`
      : nothing
  }`;
}
