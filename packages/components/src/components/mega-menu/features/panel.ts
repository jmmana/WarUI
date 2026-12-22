import { html, nothing, type TemplateResult } from 'lit';
import {
  megaInWindow,
  type WarMegaMenuFeatured,
  type WarMegaMenuItem,
  type WarMegaMenuPanel,
  type WarMegaMenuSection,
} from '../mega-menu-model.js';
import type { MegaMenuHost } from '../mega-menu-host.js';
import { renderMenuLink } from '../mega-menu-panel-links.js';
import { renderPlainList, renderSearchBox } from '../mega-menu-panel-extras.js';

export * from '../mega-menu-panel-keyboard.js';
export * from '../mega-menu-panel-hover.js';

function renderSection(
  host: MegaMenuHost,
  section: WarMegaMenuSection,
  item: WarMegaMenuItem,
  menuRole: boolean,
): TemplateResult {
  const heading = host.textFor(section.heading);
  return html`<section
    role=${menuRole ? 'group' : nothing}
    aria-label=${heading || nothing}
  >
    ${heading ? html`<h3>${host.isolate(heading)}</h3>` : nothing}
    <ul role=${menuRole ? 'menu' : nothing}>
      ${section.links.map((l) => renderMenuLink(host, l, item, menuRole))}
    </ul>
  </section>`;
}

function renderFeatured(
  host: MegaMenuHost,
  featured: WarMegaMenuFeatured | undefined,
  item: WarMegaMenuItem,
): TemplateResult | typeof nothing {
  if (
    !featured ||
    !megaInWindow(host.clockNow(), featured.from, featured.until)
  )
    return nothing;
  return html`<aside class="featured" part="featured">
    ${featured.image ? html`<img src=${featured.image} alt="" loading="lazy" />` : nothing}
    <strong>${host.isolate(featured.title)}</strong>
    ${featured.text ? html`<p>${featured.text}</p>` : nothing}
    ${featured.href ? html`<a class="link" part="link" href=${featured.href} @click=${(e: Event) => host.handleLinkClick({ id: featured.title, label: featured.title, href: featured.href }, item, e)}>${featured.cta ?? host.text('megaMore')}</a>` : nothing}
  </aside>`;
}

function renderPanelBody(
  host: MegaMenuHost,
  item: WarMegaMenuItem): TemplateResult {
  const menuRole = host.pattern === 'menu';
  const panel = host.panelOf(item);
  const state = host.loadState.get(item.id);
  if (state === 'loading')
    return html`<p role="status">${host.text('kitLoading')}</p>`;
  if (state === 'error') return renderPanelError(host, item);
  const cols = item.columns ?? host.columns;
  const { content, featured } = panel.tabs?.length
    ? renderPanelTabs(host, item, panel, cols, menuRole)
    : {
        content: renderPanelSections(host, item, panel, cols, menuRole),
        featured: panel.featured,
      };
  const feat = renderFeatured(host, featured, item);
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
            ${panel.footer.map((l) => renderMenuLink(host, l, item, menuRole))}
          </ul>`
        : nothing
    }
    <slot name="panel-${item.id}"></slot>`;
}

function renderPanelError(
  host: MegaMenuHost,
  item: WarMegaMenuItem): TemplateResult {
  return html`<p role="alert">
    ${host.text('kitFailed')}
    <button
      type="button"
      class="link"
      @click=${() => void host.fetchPanel(item)}
    >
      ${host.text('kitRetry')}
    </button>
  </p>`;
}

function resolvePanelSections(
  host: MegaMenuHost,
  sections: readonly WarMegaMenuSection[] | undefined,
): WarMegaMenuSection[] {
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

function renderPanelTabs(
  host: MegaMenuHost,
  item: WarMegaMenuItem,
  panel: WarMegaMenuPanel,
  cols: number,
  menuRole: boolean,
): { content: TemplateResult; featured: WarMegaMenuPanel['featured'] } {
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
              host.requestUpdate();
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
      ${resolvePanelSections(host, tab.sections).map((s) =>
        renderSection(host, s, item, menuRole),
      )}
    </div>
  </div>`;
  return { content, featured: tab.featured ?? panel.featured };
}

function renderPanelSections(
  host: MegaMenuHost,
  item: WarMegaMenuItem,
  panel: WarMegaMenuPanel,
  cols: number,
  menuRole: boolean,
): TemplateResult {
  const sections = resolvePanelSections(host, panel.sections);
  if (sections.length)
    return html`<div class="body" style="--_cols:${cols}">
      ${sections.map((s) => renderSection(host, s, item, menuRole))}
    </div>`;
  return html`<p part="empty">
    ${host.query.trim() ? host.text('megaNoResults') : host.text('kitEmpty')}
  </p>`;
}

/** The open top-level panel, with its backdrop. */
function openPanel(host: MegaMenuHost, item: WarMegaMenuItem): TemplateResult {
  const menu = host.pattern === 'menu';
  return html`${host.backdrop ? html`<div class="backdrop" part="backdrop" @click=${() => host.closePanel('outside')}></div>` : nothing}
    <div
      class="panel"
      part="panel"
      id="panel-${item.id}"
      role=${menu ? 'menu' : 'region'}
      aria-label=${host.textFor(item.label)}
      data-width=${item.width ?? host.width}
      data-animation=${host.animation}
      @pointerenter=${() => clearTimeout(host.timer)}
      @pointerleave=${(e: PointerEvent) => host.handlePointerLeave(e, 'panel')}
    >
      ${renderPanelBody(host, item)}
    </div>`;
}

/** The feature's parts, chosen by the core stubs. */
const PARTS = { open: openPanel, body: renderPanelBody, link: renderMenuLink, plain: renderPlainList, search: renderSearchBox };

/** Renders one part of the panel. */
export function render(
  host: MegaMenuHost,
  part: keyof typeof PARTS,
  ...args: unknown[]
): unknown {
  return (PARTS[part] as (host: MegaMenuHost, ...rest: unknown[]) => unknown)(
    host,
    ...args,
  );
}
