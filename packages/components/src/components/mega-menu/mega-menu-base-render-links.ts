import { type TemplateResult, nothing, html } from 'lit';
import type { WarMegaMenuLink, WarMegaMenuItem } from './mega-menu-model.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { WarMegaMenuBaseKeyboard } from './mega-menu-base-keyboard.js';

/** Link and badge rendering of the mega menu. */
export abstract class WarMegaMenuBaseRenderLinks extends WarMegaMenuBaseKeyboard {
  // ----------------------------------------------------------- render

  override asText(): string[] {
    const host = getMegaMenuHost(this);
    return this.model.map(
      (item) =>
        `${host.textFor(item.label)}: ${host.linksOf(item)
          .map((l) => host.textFor(l.label))
          .join(', ')}`,
    );
  }
  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow Left / Right': this.text('megaKeyBar'),
      'Arrow Down': this.text('megaKeyOpen'),
      'Arrow keys in a panel': this.text('megaKeyPanel'),
      Letters: this.text('megaKeyType'),
      Escape: this.text('megaKeyClose'),
    };
  }
  private badge(
    value: string | number | undefined,
  ): TemplateResult | typeof nothing {
    return value === undefined || value === ''
      ? nothing
      : html`<span class="badge" part="badge">${value}</span>`;
  }
  private linkEl(
    link: WarMegaMenuLink,
    item: WarMegaMenuItem,
    menuRole: boolean,
  ): TemplateResult {
    const host = getMegaMenuHost(this);
    const label = host.textFor(link.label);
    const id = link.id ?? label;
    const external =
      /^https?:\/\//.test(link.href ?? '') &&
      !(link.href ?? '').startsWith(globalThis.location?.origin ?? '\0');
    const body = this.renderLinkBody(link, label, external);
    if (link.children?.length)
      return this.renderFlyout(link, item, menuRole, id, body);
    return this.renderAnchor(link, item, menuRole, id, external, body);
  }
  private renderLinkBody(
    link: WarMegaMenuLink,
    label: string,
    external: boolean,
  ): TemplateResult {
    return html`${link.icon ? html`<span aria-hidden="true">${link.icon}</span>` : nothing}<span>${this.isolate(label)}${link.description ? html`<small>${link.description}</small>` : nothing}</span>${this.badge(link.badge)}${external ? html`<span aria-hidden="true">↗</span><span class="sr-only">${this.text('megaExternal')}</span>` : nothing}`;
  }
  private getLinkPreview(
    link: WarMegaMenuLink,
  ): { onenter: (e: Event) => void; onleave: () => void } | null {
    if (!link.preview) return null;
    const host = getMegaMenuHost(this);
    return {
      onenter: (e: Event) => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const rect = this.getBoundingClientRect();
        host.card = {
          text: link.preview!,
          x: r.left - rect.left,
          y: r.bottom - rect.top + 4,
        };
        this.requestUpdate();
      },
      onleave: () => {
        host.card = null;
        this.requestUpdate();
      },
    };
  }
  private renderFlyout(
    link: WarMegaMenuLink,
    item: WarMegaMenuItem,
    menuRole: boolean,
    id: string,
    body: TemplateResult,
  ): TemplateResult {
    const host = getMegaMenuHost(this);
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
          this.requestUpdate();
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
              ${link.children!.map((c) => this.linkEl(c, item, menuRole))}
            </ul>`
          : nothing
      }
    </li>`;
  }
  private renderAnchor(
    link: WarMegaMenuLink,
    item: WarMegaMenuItem,
    menuRole: boolean,
    id: string,
    external: boolean,
    body: TemplateResult,
  ): TemplateResult {
    const host = getMegaMenuHost(this);
    const events = this.getLinkPreview(link);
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
        @click=${(e: Event) => host.onLink(link, item, e)}
        @pointerenter=${events?.onenter ?? nothing}
        @focus=${events?.onenter ?? nothing}
        @pointerleave=${events?.onleave ?? nothing}
        @blur=${events?.onleave ?? nothing}
        >${body}</a
      >
    </li>`;
  }
}
