import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { IconButtonGroupHost } from './icon-button-group-host.js';
import type { WarIconButtonGroup } from './war-icon-button-group.js';

/** Executes render for WarIconButtonGroup. */
export function render(host: IconButtonGroupHost) {
  const items = host.items ?? [];
  const hiddenButtons = host.buttons.filter((b) =>
    b.hasAttribute('data-overflow'),
  );
  return html`<span part="items"
      >${repeat(
        items,
        (i) => i.id,
        (i) =>
          html`<war-icon-button
            class="item"
            .label=${i.label}
            .icon=${i.icon ?? ''}
            ?toggle=${i.toggle}
            .active=${i.active ?? false}
            ?disabled=${i.disabled}
            priority=${i.priority ?? 0}
            @war-icon-button-click=${() => host.emit('item-click', { id: i.id })}
            @war-icon-button-toggle=${(e: Event) =>
              host.emit('item-toggle', {
                id: i.id,
                active: (e as CustomEvent<{ active: boolean }>).detail.active,
              })}
          ></war-icon-button>`,
      )}<slot @slotchange=${host.onSlot}></slot></span
    >${
      host.overflow === 'menu' && host.hiddenCount > 0
        ? html`<war-icon-button
            part="more"
            icon="menu"
            .label=${host.i18n.message('iconButtonMore')}
            aria-haspopup="menu"
            aria-expanded=${String(host.moreOpen)}
            @war-icon-button-click=${() => (host.moreOpen = !host.moreOpen)}
          ></war-icon-button>`
        : nothing
    }${
      host.moreOpen
        ? html`<div part="menu" role="menu">
            ${hiddenButtons.map(
              (b) =>
                html`<button
                  type="button"
                  role="menuitem"
                  ?disabled=${b.disabled}
                  @click=${() => {
                    host.moreOpen = false;
                    b.click();
                  }}
                >
                  ${b.label}
                </button>`,
            )}
          </div>`
        : nothing
    }`;
}
