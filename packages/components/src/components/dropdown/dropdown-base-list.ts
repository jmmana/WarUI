import { html, nothing } from 'lit';
import type { WarDropdownItem } from './dropdown-types.js';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseActions } from './dropdown-base-actions.js';

/** Grouped item list of the dropdown. */
export abstract class DropdownBaseList extends DropdownBaseActions {
  private list(
    items: readonly WarDropdownItem[],
    role: string,
    offset = 0,
    total = items.filter((i) => getDropdownHost(this).reachable(i)).length,
  ): unknown {
    const host = getDropdownHost(this);
    const groups = new Map<string, WarDropdownItem[]>();
    for (const item of items) {
      const key = item.group ?? '';
      groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    let position = offset;
    const row = (item: WarDropdownItem) =>
      host.entry(item, host.reachable(item) ? position++ : position, total);
    return html`<ul
      role=${role}
      tabindex="-1"
      aria-label=${host.label_()}
      aria-multiselectable=${
        role === 'listbox' && host.multiple ? 'true' : nothing
      }
      aria-activedescendant=${
        host.focusMode === 'activedescendant' && host.active
          ? `item-${host.active}`
          : nothing
      }
    >
      ${[...groups].map(([group, members]) =>
        group ? this.renderGroup(group, members, row) : members.map(row),
      )}
    </ul>`;
  }

  /** One named group of items, with a heading that folds it when `collapsible`. */
  private renderGroup(
    group: string,
    members: WarDropdownItem[],
    row: (item: WarDropdownItem) => unknown,
  ): unknown {
    const host = getDropdownHost(this);
    const folded = host.collapsed.includes(group);
    return html`<li role="none">
      ${
        host.collapsible
          ? html`<button
              type="button"
              part="group-label"
              aria-expanded=${String(!folded)}
              @click=${(e: Event) => {
                e.stopPropagation();
                host.collapsed = folded
                  ? host.collapsed.filter((g) => g !== group)
                  : [...host.collapsed, group];
              }}
            >
              ${folded ? '▸' : '▾'} ${group}
            </button>`
          : html`<div part="group-label" id=${`group-${group}`}>
              ${group}
            </div>`
      }
      <ul role="group" aria-label=${group} ?hidden=${folded}>
        ${members.map(row)}
      </ul>
    </li>`;
  }
}
