import { megaSearchLinks, type WarMegaMenuItem } from './mega-menu-model.js';
import { type TemplateResult, html, nothing } from 'lit';
import { getMegaMenuHost } from './mega-menu-host.js';
import { renderPlainPanel } from './mega-menu-failed-parts.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';
import { WarMegaMenuBaseRenderMobile } from './mega-menu-base-render-mobile.js';

/** Navigation shell rendering of the mega menu: bar, search results, open panel and mobile layer. */
export abstract class WarMegaMenuBaseRenderShell extends WarMegaMenuBaseRenderMobile {
  /** Renders the bar with the items that fit and the overflow entry. */
  private renderNavigation(model: WarMegaMenuItem[]): TemplateResult {
    const host = getMegaMenuHost(this);
    const isUnlimited = host.visibleCount < 0 || this.overflow !== 'more';
    const shown = isUnlimited ? model : model.slice(0, host.visibleCount);
    const hidden = isUnlimited ? [] : model.slice(host.visibleCount);
    const openItem = host.opened
      ? model.find((i) => i.id === host.opened)
      : undefined;
    const status =
      this.error || this.loading || !model.length
        ? this.renderStatus(!model.length)
        : null;
    const more = hidden.length ? this.buildMoreItem(hidden) : null;
    const panelItem = host.opened === '__more' ? more : openItem;
    return html`<nav aria-label=${this.label || this.text('megaLabel')}>
        ${this.skipTarget ? html`<a class="skip" href=${this.skipTarget}>${this.text('megaSkip')}</a>` : nothing}
        ${this.renderBar(shown, more)}
        ${this.showTrail ? html`<div class="trail" part="trail" aria-label=${this.text('megaTrail')}>${this.getTrail().join(' › ')}</div>` : nothing}
        ${this.showRecent && host.usage.recent.length ? html`<div class="recent" part="recent"><strong>${this.text('megaRecent')}</strong>${host.usage.recent.slice(0, 5).map((r) => html`<a href=${r.href}>${r.label}</a>`)}</div>` : nothing}
        ${status ?? nothing}
        ${this.renderSearchResults(model, openItem)}
        ${this.renderOpenPanel(panelItem)}
        ${this.renderMobileLayer(model)}
        ${host.card ? html`<div class="card" role="tooltip" part="card" style="inset-inline-start:${host.card.x}px;inset-block-start:${host.card.y}px">${host.card.text}</div>` : nothing}
      </nav>
      ${this.printLayout ? host.renderPlainList(model, 'plain print-only') : nothing}
      ${this.renderExtras()}`;
  }
  private buildMoreItem(hidden: WarMegaMenuItem[]): WarMegaMenuItem {
    return {
      id: '__more',
      label: this.text('megaMore'),
      sections: [
        {
          links: hidden.map((h) => ({
            id: h.id,
            label: h.label,
            href: h.href ?? '#',
            children: h.sections?.length
              ? h.sections.flatMap((s) => s.links)
              : undefined,
          })),
        },
      ],
      columns: 1,
    };
  }
  /** Renders the bar: scroll buttons, tab list, overflow, actions, add button and extra slot. */
  private renderBar(
    shown: WarMegaMenuItem[],
    more: WarMegaMenuItem | null,
  ): TemplateResult {
    const host = getMegaMenuHost(this);
    return html`<div
      class="bar"
      part="bar"
      data-orientation=${this.orientation}
      data-style=${this.barStyle}
    >
      <slot name="start"></slot>
      ${this.renderBarItems(shown, more)}
      ${this.searchable && !host.collapsedNow ? host.renderSearchBox() : nothing}
      <slot name="end"></slot>
      <slot></slot>
    </div>`;
  }
  /** Renders the top-level items, or the trigger when collapsed on mobile. */
  private renderBarItems(
    shown: WarMegaMenuItem[],
    more: WarMegaMenuItem | null,
  ): unknown {
    const host = getMegaMenuHost(this);
    const menu = host.pattern === 'menu';
    if (host.collapsedNow && this.mobileMode === 'bottom') return nothing;
    if (host.collapsedNow)
      return html`<button
        type="button"
        class="burger"
        aria-expanded=${host.isMobileOpen ? 'true' : 'false'}
        aria-controls="mobile-menu"
        @click=${() => {
          host.isMobileOpen = !host.isMobileOpen;
          host.drill = '';
          this.requestUpdate();
        }}
      >
        ☰ <span>${this.text('megaMenuButton')}</span>
      </button>`;
    return html`<ul
      class="items"
      role=${menu ? 'menubar' : nothing}
      aria-label=${menu ? this.label || this.text('megaLabel') : nothing}
    >
      ${shown.map((item, i) => host.renderMenuItem(item, i))}
      ${more ? this.renderMoreButton() : nothing}
    </ul>`;
  }
  private renderMoreButton(): TemplateResult {
    const host = getMegaMenuHost(this);
    const menu = host.pattern === 'menu';
    return html`<li data-more role=${menu ? 'none' : nothing}>
      <button
        type="button"
        class="item"
        part="item"
        data-id="__more"
        aria-expanded=${host.opened === '__more' ? 'true' : 'false'}
        @click=${() => this.toggle('__more', 'click')}
      >
        ${this.text('megaMore')}
        <span aria-hidden="true">▾</span>
      </button>
    </li>`;
  }
  /** Renders the search suggestions listbox when options are available. */
  private renderSearchResults(
    model: WarMegaMenuItem[],
    openItem: WarMegaMenuItem | undefined,
  ): unknown {
    const host = getMegaMenuHost(this);
    const hits =
      host.query && !host.collapsedNow
        ? megaSearchLinks(model, host.query, this.language)
        : [];
    if (hits.length && host.query)
      return html`<div
        class="panel"
        part="panel"
        role="region"
        aria-label=${this.text('megaSearch')}
        data-animation="none"
      >
        <ul>
          ${hits.map((h) =>
            host.renderMenuLink(h.link, model.find((i) => i.id === h.item)!, false),
          )}
        </ul>
      </div>`;
    if (host.query && !host.collapsedNow && !openItem)
      return html`<div class="panel" part="panel" role="status">
        ${this.text('megaNoResults')}
      </div>`;
    return nothing;
  }
  /** Renders the open panel of an item through the panel feature. */
  private renderOpenPanel(panelItem: WarMegaMenuItem | null | undefined): unknown {
    const host = getMegaMenuHost(this);
    if (!panelItem || host.collapsedNow) return nothing;
    // Without the panel feature the user's slotted content still shows.
    const drawn = this.renderFeature('panel', 'open', panelItem);
    if (drawn !== nothing) return drawn;
    return html`<div data-fallback id="panel-${panelItem.id}">
      ${hasFeatureFailed(this, 'panel')
        ? renderPlainPanel(host, panelItem)
        : html`<slot name="panel-${panelItem.id}"></slot>`}
    </div>`;
  }
  /** Renders the mobile layer for the current mobile mode. */
  private renderMobileLayer(model: WarMegaMenuItem[]): unknown {
    const host = getMegaMenuHost(this);
    if (host.collapsedNow && this.mobileMode === 'bottom')
      return host.renderBottomBar(model);
    if (!host.collapsedNow || !host.isMobileOpen) return nothing;
    return html`${
      this.mobileMode === 'drawer'
        ? html`<div
            class="backdrop"
            part="backdrop"
            @click=${() => {
              host.isMobileOpen = false;
              this.requestUpdate();
            }}
          ></div>`
        : nothing
    }${host.renderMobile(model)}`;
  }
}
