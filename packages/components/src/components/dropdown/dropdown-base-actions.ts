import { html, nothing } from 'lit';
import type { WarDropdownItem, WarDropdownItemAction } from './dropdown-types.js';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseRows } from './dropdown-base-rows.js';

/** Secondary action buttons of the dropdown rows: confirmation, clicks and arrow-key movement. */
export abstract class DropdownBaseActions extends DropdownBaseRows {
  private renderActions(item: WarDropdownItem): unknown {
    if (!item.actions?.length) return nothing;
    return html`<span part="actions" role="group" aria-label=${item.label}>
      ${item.actions.map((action) => this.renderAction(item, action))}
    </span>`;
  }

  /** One secondary action button of an item. */
  private renderAction(
    item: WarDropdownItem,
    action: WarDropdownItemAction,
  ): unknown {
    const host = getDropdownHost(this);
    const asking = host.confirming === `${item.id}:${action.id}`;
    return html`<button
      type="button"
      part="action"
      tabindex="-1"
      data-action=${action.id}
      data-item=${item.id}
      data-item-tone=${action.tone ?? nothing}
      aria-label=${asking ? (action.confirmMessage ?? action.label) : `${action.label}: ${item.label}`}
      @click=${(event: Event) =>
        this.handleActionClick(event, item, action, asking)}
      @keydown=${(event: KeyboardEvent) => this.handleActionNavigation(event)}
    >
      ${asking ? (action.confirmMessage ?? action.label) : (action.icon ?? action.label)}
    </button>`;
  }

  /** Runs an action, or asks for confirmation first when it needs one. */
  private handleActionClick(
    event: Event,
    item: WarDropdownItem,
    action: WarDropdownItemAction,
    asking: boolean,
  ): void {
    const host = getDropdownHost(this);
    event.stopPropagation();
    if (action.confirmMessage && !asking) {
      host.confirming = `${item.id}:${action.id}`;
      this.requestUpdate();
      return;
    }
    host.confirming = '';
    this.fire('item-action', { id: item.id, action: action.id });
    this.requestUpdate();
  }

  /** Moves between the actions of a row with the arrow keys and leaves them with Escape. */
  private handleActionNavigation(event: KeyboardEvent): void {
    const host = getDropdownHost(this);
    const list = [
      ...(
        event.currentTarget as HTMLElement
      ).parentElement!.querySelectorAll<HTMLElement>('[part="action"]'),
    ];
    const at = list.indexOf(event.currentTarget as HTMLElement);
    const next =
      event.key === 'ArrowRight'
        ? list[at + 1]
        : event.key === 'ArrowLeft'
          ? list[at - 1]
          : undefined;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      if (next) next.focus();
      else if (event.key === 'ArrowLeft') this.focusMainItem(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      host.confirming = '';
      this.requestUpdate();
      this.focusMainItem(event);
    } else event.stopPropagation();
  }

  /** Moves focus from an action back to the main button of its row. */
  private focusMainItem(event: Event): void {
    (event.currentTarget as HTMLElement)
      .closest('li')
      ?.querySelector<HTMLElement>('[part~="item"]')
      ?.focus();
  }
}
