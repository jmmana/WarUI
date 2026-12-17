import { type WarMegaMenuSection, type WarMegaMenuPanel, type WarMegaMenuItem, type WarMegaMenuFeatured, megaInWindow } from './mega-menu-model.js';
import { type TemplateResult, html, nothing } from 'lit';
import { getMegaMenuHost } from './mega-menu-host.js';
import { WarMegaMenuBaseRenderLinks } from './mega-menu-base-render-links.js';

/** Panel section, featured and item rendering of the mega menu. */
export abstract class WarMegaMenuBaseRenderPanels extends WarMegaMenuBaseRenderLinks {
  private sectionEl(
    section: WarMegaMenuSection,
    item: WarMegaMenuItem,
    menuRole: boolean,
  ): TemplateResult {
    const host = getMegaMenuHost(this);
    const heading = host.textFor(section.heading);
    return html`<section
      role=${menuRole ? 'group' : nothing}
      aria-label=${heading || nothing}
    >
      ${heading ? html`<h3>${this.isolate(heading)}</h3>` : nothing}
      <ul role=${menuRole ? 'menu' : nothing}>
        ${section.links.map((l) => host.linkEl(l, item, menuRole))}
      </ul>
    </section>`;
  }
  private featuredEl(
    featured: WarMegaMenuFeatured | undefined,
    item: WarMegaMenuItem,
  ): TemplateResult | typeof nothing {
    const host = getMegaMenuHost(this);
    if (
      !featured ||
      !megaInWindow(host.clockNow(), featured.from, featured.until)
    )
      return nothing;
    return html`<aside class="featured" part="featured">
      ${featured.image ? html`<img src=${featured.image} alt="" loading="lazy" />` : nothing}
      <strong>${this.isolate(featured.title)}</strong>
      ${featured.text ? html`<p>${featured.text}</p>` : nothing}
      ${featured.href ? html`<a class="link" part="link" href=${featured.href} @click=${(e: Event) => host.onLink({ id: featured.title, label: featured.title, href: featured.href }, item, e)}>${featured.cta ?? this.text('megaMore')}</a>` : nothing}
    </aside>`;
  }
  private panelBody(item: WarMegaMenuItem): TemplateResult {
    const host = getMegaMenuHost(this);
    const menuRole = host.pattern === 'menu';
    const panel = host.panelOf(item);
    const state = host.loadState.get(item.id);
    if (state === 'loading')
      return html`<p role="status">${this.text('kitLoading')}</p>`;
    if (state === 'error') return this.renderPanelError(item);
    const cols = item.columns ?? this.columns;
    const { content, featured } = panel.tabs?.length
      ? this.renderPanelTabs(item, panel, cols, menuRole)
      : {
          content: this.renderPanelSections(item, panel, cols, menuRole),
          featured: panel.featured,
        };
    const feat = this.featuredEl(featured, item);
    return html`<div class="layout" ?data-featured=${feat !== nothing}>
        ${content}${feat}
      </div>
      ${
        panel.footer?.length
          ? html`<ul
              class="footer"
              part="footer"
              role=${menuRole ? 'menu' : nothing}
            >
              ${panel.footer.map((l) => host.linkEl(l, item, menuRole))}
            </ul>`
          : nothing
      }
      <slot name="panel-${item.id}"></slot>`;
  }
  private renderPanelError(item: WarMegaMenuItem): TemplateResult {
    const host = getMegaMenuHost(this);
    return html`<p role="alert">
      ${this.text('kitFailed')}
      <button
        type="button"
        class="link"
        @click=${() => void host.fetchPanel(item)}
      >
        ${this.text('kitRetry')}
      </button>
    </p>`;
  }
  private filterPanelSections(
    sections: readonly WarMegaMenuSection[] | undefined,
  ): WarMegaMenuSection[] {
    const host = getMegaMenuHost(this);
    const query = host.query.trim().toLowerCase();
    return (sections ?? [])
      .map((s) => ({
        ...s,
        links: query
          ? s.links.filter((l) =>
              `${host.textFor(l.label)} ${l.description ?? ''}`
                .toLowerCase()
                .includes(query),
            )
          : s.links,
      }))
      .filter((s) => s.links.length);
  }
  private renderPanelTabs(
    item: WarMegaMenuItem,
    panel: WarMegaMenuPanel,
    cols: number,
    menuRole: boolean,
  ): { content: TemplateResult; featured: WarMegaMenuPanel['featured'] } {
    const host = getMegaMenuHost(this);
    const tabs = panel.tabs!;
    const current = host.tabs.get(item.id) ?? tabs[0]!.id;
    const tab = tabs.find((t) => t.id === current) ?? tabs[0]!;
    const content = html`<div class="tabs">
      <div class="tablist" role="tablist" aria-orientation="vertical">
        ${tabs.map(
          (t) =>
            html`<button
              type="button"
              class="tab"
              role="tab"
              aria-selected=${t.id === tab.id ? 'true' : 'false'}
              aria-controls="tp-${item.id}"
              @click=${() => {
                host.tabs.set(item.id, t.id);
                this.requestUpdate();
              }}
            >
              ${host.textFor(t.label)}
            </button>`,
        )}
      </div>
      <div
        id="tp-${item.id}"
        role="tabpanel"
        class="body"
        style="--_cols:${cols}"
      >
        ${this.filterPanelSections(tab.sections).map((s) =>
          this.sectionEl(s, item, menuRole),
        )}
      </div>
    </div>`;
    return { content, featured: tab.featured ?? panel.featured };
  }
  private renderPanelSections(
    item: WarMegaMenuItem,
    panel: WarMegaMenuPanel,
    cols: number,
    menuRole: boolean,
  ): TemplateResult {
    const host = getMegaMenuHost(this);
    const sections = this.filterPanelSections(panel.sections);
    if (sections.length)
      return html`<div class="body" style="--_cols:${cols}">
        ${sections.map((s) => this.sectionEl(s, item, menuRole))}
      </div>`;
    return html`<p part="empty">
      ${host.query.trim() ? this.text('megaNoResults') : this.text('kitEmpty')}
    </p>`;
  }
  private itemEl(item: WarMegaMenuItem, index: number): TemplateResult {
    const host = getMegaMenuHost(this);
    const label = host.textFor(item.label);
    const panel = host.hasPanel(item);
    const menu = host.pattern === 'menu';
    const open = host.opened === item.id;
    const tab = this.roving ? (index === host.active ? 0 : -1) : 0;
    const trail = host.inTrail(item);
    const common = html`${this.isolate(label)}${host.badge(item.badge)}${panel ? html`<span aria-hidden="true">▾</span>` : nothing}`;
    return html`<li role=${menu ? 'none' : nothing} data-item=${item.id}>
      ${
        panel
          ? html`<button
              type="button"
              class="item"
              part="item"
              data-id=${item.id}
              role=${menu ? 'menuitem' : nothing}
              aria-haspopup=${menu ? 'true' : nothing}
              aria-expanded=${open ? 'true' : 'false'}
              aria-controls=${open ? `panel-${item.id}` : nothing}
              ?data-trail=${trail}
              tabindex=${tab}
              @click=${(e: Event) => host.activate(item, e)}
              @pointerenter=${(e: PointerEvent) => host.enter(item, e)}
              @pointerleave=${(e: PointerEvent) => host.leave(e, 'item')}
              @focus=${() => {
                if (host.openOnFocus && !host.collapsedNow)
                  this.open(item.id, 'focus');
              }}
            >
              ${common}
            </button>`
          : html`<a
              class="item"
              part="item"
              data-id=${item.id}
              role=${menu ? 'menuitem' : nothing}
              href=${item.href ?? '#'}
              aria-current=${host.isCurrent(item.href) ? 'page' : nothing}
              ?data-trail=${trail}
              tabindex=${tab}
              @click=${(e: Event) => host.onLink({ id: item.id, label: item.label, href: item.href }, item, e)}
              >${common}</a
            >`
      }
    </li>`;
  }
}
