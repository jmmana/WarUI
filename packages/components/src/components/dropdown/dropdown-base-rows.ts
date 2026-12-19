import { html, nothing } from 'lit';
import type { WarDropdownItem } from './dropdown-types.js';
import { getDropdownHost, type DropdownEntryContext } from './dropdown-host.js';
import { DropdownBaseEntries } from './dropdown-base-entries.js';
import type * as Reorder from './features/reorder.js';

/** Row rendering of the dropdown: one item as a link or button with its handlers and submenu. */
export abstract class DropdownBaseRows extends DropdownBaseEntries {
  private entry(item: WarDropdownItem, index: number, total: number): unknown {
    const host = getDropdownHost(this);
    if (item.type === 'separator') return html`<li role="separator"></li>`;
    if (item.type === 'label')
      return html`<li part="group-label" role="presentation">
        ${item.label}
      </li>`;
    const isOpen = host.path.includes(item.id);
    const context: DropdownEntryContext = {
      index,
      total,
      isOpen,
      role: this.getRole(item),
      isActive: host.active === item.id,
      click: this.createClickHandler(item),
      enter: this.createEnterHandler(item),
    };
    const body = item.href
      ? this.renderLink(item, context)
      : this.renderButton(item, context);
    return html`<li role="none" ?data-has-actions=${!!item.actions?.length}>
      ${body}${host.renderActions(item)}${this.renderSubmenu(item, isOpen)}
    </li>`;
  }

  /** The ARIA role of an item row for the current pattern and selection mode. */
  private getRole(item: WarDropdownItem): string {
    const host = getDropdownHost(this);
    if (this.pattern === 'listbox') return 'option';
    if (item.type === 'radio') return 'menuitemradio';
    if (item.type === 'checkbox' || item.type === 'switch' || host.multiple)
      return 'menuitemcheckbox';
    return host.selectable ? 'menuitemradio' : 'menuitem';
  }

  /** The `aria-checked` value of an item, or nothing when it is not checkable. */
  private getCheckedState(item: WarDropdownItem): unknown {
    const host = getDropdownHost(this);
    const checkable =
      item.type === 'checkbox' ||
      item.type === 'switch' ||
      item.type === 'radio';
    return this.pattern !== 'listbox' &&
      (checkable || host.selectable || host.multiple)
      ? String(host.isChecked(item))
      : nothing;
  }

  /** Pointer handler that highlights the item and opens or closes its submenu after a short delay. */
  private createEnterHandler(item: WarDropdownItem): () => void {
    const host = getDropdownHost(this);
    return () => {
      host.activate_(item.id, false);
      clearTimeout(host.subTimer);
      if (host.layout === 'drilldown' || host.layout === 'tree') return;
      // The delay lets the pointer cross siblings on its way into a submenu.
      host.subTimer = setTimeout(() => {
        if (item.children) host.openSubmenu(item.id, false);
        else host.path = host.parentsOf(item.id);
      }, host.safeDelay);
    };
  }

  /** Click handler that routes links and activates the item. */
  private createClickHandler(item: WarDropdownItem): (event: Event) => void {
    return (event: Event) => {
      event.stopPropagation();
      if (item.href && !item.disabled) {
        if (!this.fire('navigate', { href: item.href }, true))
          event.preventDefault();
      }
      void this.activateItem(item);
    };
  }

  /** Moves focus into the row actions on ArrowRight; otherwise lets the reorder feature handle the key. */
  private handleActionKey(
    e: KeyboardEvent,
    item: WarDropdownItem,
    reorder: typeof Reorder | undefined,
  ): void {
    if (e.key === 'ArrowRight' && item.actions?.length && !item.children) {
      e.preventDefault();
      e.stopPropagation();
      (e.currentTarget as HTMLElement)
        .closest('li')
        ?.querySelector<HTMLElement>('[part="action"]')
        ?.focus();
      return;
    }
    reorder?.key(this, e, item);
  }

  /** The item as a link row. */
  private renderLink(item: WarDropdownItem, context: DropdownEntryContext): unknown {
    const host = getDropdownHost(this);
    return html`<a
          part="item"
          role=${context.role}
          id=${`item-${item.id}`}
          data-id=${item.id}
          ?data-active=${context.isActive}
          tabindex=${context.isActive ? '0' : '-1'}
          href=${item.href}
          target=${item.target ?? nothing}
          rel=${item.target === '_blank' ? 'noopener' : nothing}
          title=${item.tooltip ?? nothing}
          @click=${context.click}
          @pointerenter=${context.enter}
          >${host.content_(item)}</a
        >`;
  }

  /** The item as a button row, with drag and keyboard handlers when reordering. */
  private renderButton(item: WarDropdownItem, context: DropdownEntryContext): unknown {
    const host = getDropdownHost(this);
    const checked = this.getCheckedState(item);
    const reorder = this.feature<typeof Reorder>('reorder');
    return html`<button
          type="button"
          part="item"
          role=${context.role}
          id=${`item-${item.id}`}
          data-id=${item.id}
          data-item-tone=${item.tone ?? (item.destructive ? 'danger' : nothing)}
          ?data-selected=${!!item.selected}
          aria-current=${item.selected ? 'true' : nothing}
          ?data-active=${context.isActive}
          tabindex=${context.isActive && host.focusMode === 'roving' ? '0' : '-1'}
          aria-checked=${checked}
          aria-roledescription=${item.type === 'switch' ? 'switch' : nothing}
          aria-selected=${this.pattern === 'listbox' ? String(host.isChecked(item)) : nothing}
          aria-disabled=${item.disabled ? 'true' : nothing}
          aria-haspopup=${item.children ? 'menu' : nothing}
          aria-expanded=${item.children ? String(context.isOpen) : nothing}
          aria-posinset=${context.index + 1}
          aria-setsize=${context.total}
          title=${
            item.disabled
              ? (item.disabledReason ?? nothing)
              : (item.tooltip ?? nothing)
          }
          draggable=${host.reorderable ? 'true' : nothing}
          @dragstart=${reorder && ((e: DragEvent) => reorder.dragStart(e, item))}
          @dragover=${reorder && ((e: DragEvent) => host.reorderable && e.preventDefault())}
          @drop=${reorder && ((e: DragEvent) => reorder.drop(this, e, item))}
          @keydown=${(e: KeyboardEvent) =>
            this.handleActionKey(e, item, reorder)}
          @click=${context.click}
          @pointerenter=${context.enter}
        >
          ${host.content_(item)}
        </button>`;
  }

  /** The nested list of an open item, as a submenu or a tree branch. */
  private renderSubmenu(item: WarDropdownItem, isOpen: boolean): unknown {
    const host = getDropdownHost(this);
    if (!item.children || !isOpen) return nothing;
    if (host.layout === 'list')
      return html`<div part="submenu">${host.list(item.children, 'menu')}</div>`;
    return host.layout === 'tree'
      ? html`<div part="tree-children">
          ${host.list(item.children, 'group')}
        </div>`
      : nothing;
  }
}
