import { html, nothing } from 'lit';
import type { WarSidebarItem } from './sidebar-model.js';
import type { Row } from './sidebar-types.js';
import type { SidebarHost } from './sidebar-host.js';

/** Renders the action menu of a row while it is open. */
export function renderRowMenu(host: SidebarHost, item: WarSidebarItem, actions: NonNullable<WarSidebarItem['actions']>) {
  return host.ui.menuFor === item.id
        ? html`<div class="menu" role="group">
            ${actions.map(
              (action) =>
                html`<button
                  class="tool"
                  type="button"
                  @click=${() => {
                    host.put('menuFor', '');
                    host.change('action', item.id, { action: action.id });
                    host.focus({ id: item.id });
                  }}
                >
                  ${action.label}
                </button>`,
            )}
          </div>`
        : nothing;
}

/** Renders the error state of a row with its retry button. */
export function renderRowError(host: SidebarHost, item: WarSidebarItem) {
  return item.error || host.failed.has(item.id)
        ? html`<div class="state extra" role="alert">
            ${item.error ?? ''}
            <button
              class="tool"
              type="button"
              @click=${() => {
                host.change('retry', item.id);
                if (host.failed.has(item.id)) void host.loadInto(item);
              }}
            >
              ${host.text('sidebarRetry')}
            </button>
          </div>`
        : nothing;
}

/** Renders the nested list of an open parent row. */
export function renderRowChildren(host: SidebarHost, row: Row, nested: unknown) {
  const { item } = row;
  const real = item.children?.filter((child) => !child.type) ?? [];
  return nested
        ? html`<ul>
            ${(item.children ?? []).map((child) =>
              host.renderRow(
                {
                  item: child,
                  depth: row.depth + 1,
                  section: row.section,
                  position: real.indexOf(child) + 1,
                  size: real.length,
                },
                false,
              ),
            )}
          </ul>`
        : nothing;
}
