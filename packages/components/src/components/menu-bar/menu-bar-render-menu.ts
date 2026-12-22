import type { WarMenuBarItem } from './menu-bar-types.js';
import { html, nothing } from 'lit';
import { ref } from 'lit/directives/ref.js';
import {
  handleMenuAfterClose,
  handleMenuOpenChange,
  handleMenuPointerEnter,
  handleMenuPointerLeave,
  resolveMenuOptions,
} from './menu-bar-menu-events.js';
import type { MenuBarHost } from './menu-bar-host.js';
import type { ItemView } from './menu-bar-render-items.js';

/** Renders a top-level item with its `war-context-menu`. */
export function renderMenuItem(
  host: MenuBarHost,
  item: WarMenuBarItem,
  children: readonly WarMenuBarItem[],
  overrides: Record<string, unknown>,
  view: ItemView,
  caption: unknown,
): unknown {
  const { tab, disabled, current, onFocus } = view;
  const options = resolveMenuOptions(host, item, overrides);
  return html`<war-context-menu
    ${ref((element) => element && Object.assign(element, options))}
    data-menu=${item.id}
    .items=${children}
    .label=${item.label}
    .lang=${host.localize.locale}
    .dir=${host.direction}
    @war-before-open=${(event: Event) => {
      if (!host.fire('before-menu-open', { id: item.id }, true))
        event.preventDefault();
    }}
    @war-open-change=${(event: CustomEvent<{ open: boolean }>) =>
      handleMenuOpenChange(host, item, event)}
    @war-after-close=${(event: CustomEvent<{ reason: string }>) =>
      handleMenuAfterClose(host, event)}
    @war-select=${(event: CustomEvent<{ item: WarMenuBarItem }>) =>
      host.completed(event.detail.item)}
    @pointerenter=${(event: PointerEvent) =>
      handleMenuPointerEnter(host, item, event)}
    @pointerleave=${() => handleMenuPointerLeave(host, item)}
  >
    <button
      slot="trigger"
      type="button"
      part="item"
      role="menuitem"
      data-top=${item.id}
      data-label=${item.label}
      tabindex=${tab}
      ?disabled=${disabled}
      aria-current=${current}
      title=${item.tooltip ?? nothing}
      @focus=${onFocus}
    >
      ${caption}
    </button>
  </war-context-menu>`;
}
