import type { WarDropdownItem } from './dropdown-types.js';
import { html, nothing } from 'lit';
import { shortcutLabel } from './dropdown-model.js';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseNavigation } from './dropdown-base-navigation.js';
import type * as Reorder from './features/reorder.js';

/** Item content and row rendering of the dropdown.
 *
 * @csspart trigger - Built-in trigger button.
 * @csspart main-action - Main button of a split trigger.
 * @csspart panel - The floating list.
 * @csspart item - One item.
 * @csspart shortcut - Keyboard hint.
 * @csspart submenu - Child list.
 * @csspart search - Search input.
 */
export abstract class DropdownBaseEntries extends DropdownBaseNavigation {
  private content_(item: WarDropdownItem): unknown {
    const host = getDropdownHost(this);
    if (host.itemTemplate) {
      // A broken template costs its decoration, not the whole menu.
      try {
        return host.itemTemplate(item);
      } catch (error) {
        queueMicrotask(() => this.fire('error', { error: String(error) }));
        return html`<span part="label">${item.label}</span>`;
      }
    }
    return html`${this.renderMark(item)}
      ${
        item.icon
          ? html`<span part="icon-cell" aria-hidden="true">${item.icon}</span>`
          : nothing
      }
      <span part="label"
        ><bdi>${host.highlighted(item)}</bdi>${
          item.description
            ? html`<span part="description">${item.description}</span>`
            : nothing
        }</span
      >
      ${item.meta ? html`<span part="meta">${item.meta}</span>` : nothing}
      ${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}
      ${
        item.shortcut
          ? html`<kbd part="shortcut"
              >${shortcutLabel(item.shortcut, host.mac, host.keyNames)}</kbd
            >`
          : nothing
      }
      ${this.renderSubmenuArrow(item)}`;
  }

  /** The switch track or check mark in front of an item, or nothing. */
  private renderMark(item: WarDropdownItem): unknown {
    const host = getDropdownHost(this);
    const checkable =
      host.selectable ||
      host.multiple ||
      item.type === 'checkbox' ||
      item.type === 'switch' ||
      item.type === 'radio';
    if (item.type === 'switch')
      return html`<span
        part="switch"
        aria-hidden="true"
        ?data-on=${host.isChecked(item)}
      ></span>`;
    if (!checkable) return nothing;
    return html`<span part="check" aria-hidden="true"
      >${
        host.isChecked(item)
          ? host.indicator === 'dot' || item.type === 'radio'
            ? '●'
            : '✓'
          : ''
      }</span
    >`;
  }

  /** The arrow that marks an item with children. */
  private renderSubmenuArrow(item: WarDropdownItem): unknown {
    const host = getDropdownHost(this);
    if (!item.children) return nothing;
    return html`<span aria-hidden="true"
      >${
        host.layout === 'tree'
          ? host.path.includes(item.id)
            ? '▾'
            : '▸'
          : this.direction === 'rtl'
            ? '‹'
            : '›'
      }</span
    >`;
  }

  private confirming = '';
}
