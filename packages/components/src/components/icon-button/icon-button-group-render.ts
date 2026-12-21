import { type TemplateResult, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { IconButtonGroupHost } from './icon-button-group-host.js';

type Item = NonNullable<IconButtonGroupHost['items']>[number];

/** Renders one item of the group as a war-icon-button. */
function renderGroupItem(host: IconButtonGroupHost, i: Item): TemplateResult {
  return html`<war-icon-button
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
  ></war-icon-button>`;
}

/** Renders the overflow menu listing the buttons hidden by priority. */
function renderOverflowMenu(host: IconButtonGroupHost): TemplateResult | typeof nothing {
  if (!host.moreOpen) return nothing;
  const hiddenButtons = host.buttons.filter((b) =>
    b.hasAttribute('data-overflow'),
  );
  return html`<div part="menu" role="menu">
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
  </div>`;
}

/** Executes render for WarIconButtonGroup. */
export function render(host: IconButtonGroupHost) {
  const items = host.items ?? [];
  return html`<span part="items"
      >${repeat(items, (i) => i.id, (i) => renderGroupItem(host, i))}<slot
        @slotchange=${host.onSlot}
      ></slot></span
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
    }${renderOverflowMenu(host)}`;
}
