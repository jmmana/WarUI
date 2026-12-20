import type { WarMegaMenuItem, WarMegaMenuLink } from './mega-menu-model.js';
import { type TemplateResult, html, nothing } from 'lit';
import { getMegaMenuHost } from './mega-menu-host.js';
import { WarMegaMenuBaseRenderPanels } from './mega-menu-base-render-panels.js';

/** Mobile list, bottom bar, swipe and search box rendering of the mega menu. */
export abstract class WarMegaMenuBaseRenderMobile extends WarMegaMenuBaseRenderPanels {
  private mobile(model: WarMegaMenuItem[]): TemplateResult {
    return this.renderFeature('mobile', model) as TemplateResult;
  }
  private plainList(model: WarMegaMenuItem[], cls: string): TemplateResult {
    const host = getMegaMenuHost(this);
    const links = (list: readonly WarMegaMenuLink[]): TemplateResult => html`<ul>
      ${list.map(
        (l) =>
          html`<li>
            <a href=${l.href ?? '#'}>${host.textFor(l.label)}</a>${l.children?.length ? links(l.children) : nothing}
          </li>`,
      )}
    </ul>`;
    return html`<nav
      class=${cls}
      part="plain"
      aria-label=${this.label || this.text('megaLabel')}
    >
      <ul>
        ${model.map(
          (item) => html`<li>
            ${item.href ? html`<a href=${item.href}>${host.textFor(item.label)}</a>` : html`<span>${host.textFor(item.label)}</span>`}
            ${host.linksOf(item).length ? links(host.linksOf(item)) : nothing}
          </li>`,
        )}
      </ul>
    </nav>`;
  }
  private bottomBar(model: WarMegaMenuItem[]): TemplateResult {
    return this.renderFeature('bottom', model) as TemplateResult;
  }
  private swipe(event: PointerEvent): void {
    const host = getMegaMenuHost(this);
    if (this.mobileMode !== 'drawer' || event.pointerType === 'mouse') return;
    const start = event.clientX;
    const up = (e: PointerEvent) => {
      this.ownerDocument.removeEventListener('pointerup', up);
      const delta = e.clientX - start;
      if ((this.direction === 'rtl' ? delta : -delta) > 60) {
        host.mobileOpen = false;
        this.requestUpdate();
      }
    };
    this.ownerDocument.addEventListener('pointerup', up);
  }
  private searchBox(): TemplateResult {
    const host = getMegaMenuHost(this);
    return html`<input
      class="search"
      part="search"
      type="search"
      role="searchbox"
      aria-label=${this.text('megaSearch')}
      placeholder=${this.text('megaSearch')}
      .value=${host.query}
      @input=${(e: Event) => {
        this.setSearch((e.target as HTMLInputElement).value);
      }}
    />`;
  }
}
