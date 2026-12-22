/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
import { html, nothing, type TemplateResult } from 'lit';
import { megaBottomBarSplit } from '../mega-menu-extras.js';
import type { WarMegaMenuItem } from '../mega-menu-model.js';

type Host = Record<string, any>;
/** Renders the bottom navigation bar. */
export function render(host: Host, model: WarMegaMenuItem[]) {
  const { main, more: rest } = megaBottomBarSplit(model, host.moreItems as number);
  const entry = (item: WarMegaMenuItem): TemplateResult => html`<li>
    <a
      class="item"
      part="item"
      href=${item.href ?? host.linksOf(item)[0]?.href ?? '#'}
      aria-current=${host.isCurrent(item.href) ? 'page' : nothing}
      @click=${(e: Event) => host.handleLinkClick({ id: item.id, label: item.label, href: item.href }, item, e)}
      >${host.textFor(item.label)}${host.badge(item.badge)}</a
    >
  </li>`;
  return html`<div class="drawer" id="mobile-menu" part="drawer" data-mode="bottom">
    ${rest.length && host.moreOpen ? html`<ul class="more">${rest.map(entry)}</ul>` : nothing}
    <ul class="tabbar">
      ${main.map(entry)}
      ${
        rest.length
          ? html`<li>
              <button
                type="button"
                class="item more-button"
                part="item"
                aria-expanded=${host.moreOpen ? 'true' : 'false'}
                @click=${() => {
                  host.moreOpen = !host.moreOpen;
                  host.requestUpdate();
                }}
              >
                ${host.text('megaMore')}
              </button>
            </li>`
          : nothing
      }
    </ul>
  </div>`;
}
