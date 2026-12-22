import { html, nothing, type TemplateResult } from 'lit';
import type { WarMegaMenuItem, WarMegaMenuLink } from './mega-menu-model.js';
import type { MegaMenuHost } from './mega-menu-host.js';

/** Renders one link of a panel with its children. */
export function renderMenuLink(
  host: MegaMenuHost,
  link: WarMegaMenuLink,
  item: WarMegaMenuItem,
  menuRole: boolean,
): TemplateResult {
  const label = host.textFor(link.label);
  const id = link.id ?? label;
  const external =
    /^https?:\/\//.test(link.href ?? '') &&
    !(link.href ?? '').startsWith(globalThis.location?.origin ?? '\0');
  const body = renderLinkBody(host, link, label, external);
  if (link.children?.length)
    return renderFlyout(host, link, item, menuRole, id, body);
  return renderAnchor(host, link, item, menuRole, id, external, body);
}

function renderLinkBody(
  host: MegaMenuHost,
  link: WarMegaMenuLink,
  label: string,
  external: boolean,
): TemplateResult {
  return html`${link.icon ? html`<span aria-hidden="true">${link.icon}</span>` : nothing}<span>${host.isolate(label)}${link.description ? html`<small>${link.description}</small>` : nothing}</span>${host.badge(link.badge)}${external ? html`<span aria-hidden="true">↗</span><span class="sr-only">${host.text('megaExternal')}</span>` : nothing}`;
}

function getLinkPreview(
  host: MegaMenuHost,
  link: WarMegaMenuLink,
): { onenter: (e: Event) => void; onleave: () => void } | null {
  if (!link.preview) return null;
  return {
    onenter: (e: Event) => {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const rect = host.getBoundingClientRect();
      host.card = {
        text: link.preview!,
        x: r.left - rect.left,
        y: r.bottom - rect.top + 4,
      };
      host.requestUpdate();
    },
    onleave: () => {
      host.card = null;
      host.requestUpdate();
    },
  };
}

function renderFlyout(
  host: MegaMenuHost,
  link: WarMegaMenuLink,
  item: WarMegaMenuItem,
  menuRole: boolean,
  id: string,
  body: TemplateResult,
): TemplateResult {
  return html`<li class="flyout" role=${menuRole ? 'none' : nothing}>
    <button
      type="button"
      class="link"
      part="link"
      role=${menuRole ? 'menuitem' : nothing}
      data-sub=${id}
      aria-expanded=${host.sub === id ? 'true' : 'false'}
      aria-haspopup="true"
      @click=${() => {
        host.sub = host.sub === id ? '' : id;
        host.requestUpdate();
      }}
    >
      ${body}<span aria-hidden="true">▸</span>
    </button>
    ${
      host.sub === id
        ? html`<ul
            class="sub"
            data-flyout
            role=${menuRole ? 'menu' : nothing}
          >
            ${link.children!.map((c) => renderMenuLink(host, c, item, menuRole))}
          </ul>`
        : nothing
    }
  </li>`;
}

function renderAnchor(
  host: MegaMenuHost,
  link: WarMegaMenuLink,
  item: WarMegaMenuItem,
  menuRole: boolean,
  id: string,
  external: boolean,
  body: TemplateResult,
): TemplateResult {
  const events = getLinkPreview(host, link);
  return html`<li role=${menuRole ? 'none' : nothing}>
    <a
      class="link"
      part="link"
      role=${menuRole ? 'menuitem' : nothing}
      href=${link.href ?? '#'}
      target=${link.target ?? (external ? '_blank' : nothing)}
      rel=${external || link.target === '_blank' ? 'noopener noreferrer' : nothing}
      aria-current=${host.isCurrent(link.href) ? 'page' : nothing}
      aria-disabled=${link.disabled ? 'true' : nothing}
      data-link=${id}
      @click=${(e: Event) => host.handleLinkClick(link, item, e)}
      @pointerenter=${events?.onenter ?? nothing}
      @focus=${events?.onenter ?? nothing}
      @pointerleave=${events?.onleave ?? nothing}
      @blur=${events?.onleave ?? nothing}
      >${body}</a
    >
  </li>`;
}
