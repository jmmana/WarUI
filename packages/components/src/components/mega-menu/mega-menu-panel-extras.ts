import { html, nothing, type TemplateResult } from 'lit';
import type { WarMegaMenuItem, WarMegaMenuLink } from './mega-menu-model.js';
import type { MegaMenuHost } from './mega-menu-host.js';

/** Renders the items as a plain nested list. */
export function renderPlainList(
  host: MegaMenuHost,
  model: WarMegaMenuItem[],
  cls: string,
): TemplateResult {
  const links = (list: readonly WarMegaMenuLink[]): TemplateResult =>
    html`<ul>
      ${list.map(
        (l) =>
          html`<li>
            <a href=${l.href ?? '#'}>${host.textFor(l.label)}</a
            >${l.children?.length ? links(l.children) : nothing}
          </li>`,
      )}
    </ul>`;
  return html`<nav
    class=${cls}
    part="plain"
    aria-label=${host.label || host.text('megaLabel')}
  >
    <ul>
      ${model.map(
        (item) =>
          html`<li>
            ${item.href ? html`<a href=${item.href}>${host.textFor(item.label)}</a>` : html`<span>${host.textFor(item.label)}</span>`}
            ${host.linksOf(item).length ? links(host.linksOf(item)) : nothing}
          </li>`,
      )}
    </ul>
  </nav>`;
}

/** Renders the search box and its results. */
export function renderSearchBox(host: MegaMenuHost): TemplateResult {
  return html`<input
    class="search"
    part="search"
    type="search"
    role="searchbox"
    aria-label=${host.text('megaSearch')}
    placeholder=${host.text('megaSearch')}
    .value=${host.query}
    @input=${(e: Event) => {
      host.setSearch((e.target as HTMLInputElement).value);
    }}
  />`;
}
