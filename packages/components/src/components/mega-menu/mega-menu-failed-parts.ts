/** Plain links that stand in for the panel parts whose chunk failed to load. */
import { html } from 'lit';
import type { WarMegaMenuItem, WarMegaMenuLink } from './mega-menu-model.js';
import type { MegaMenuHost } from './mega-menu-host.js';

/** One link of a plain list. */
export function renderPlainLink(host: MegaMenuHost, link: WarMegaMenuLink) {
  return html`<li>
    <a href=${link.href ?? '#'}>${host.textFor(link.label)}</a>
  </li>`;
}

/** Every link of an item's panel, followed by the slotted panel content. */
export function renderPlainPanel(host: MegaMenuHost, item: WarMegaMenuItem) {
  return html`<ul>
      ${host.linksOf(item).map((link) => renderPlainLink(host, link))}
    </ul>
    <slot name="panel-${item.id}"></slot>`;
}
