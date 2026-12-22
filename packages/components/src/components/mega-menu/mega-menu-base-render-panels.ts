import { type WarMegaMenuItem } from './mega-menu-model.js';
import { type TemplateResult, html, nothing } from 'lit';
import { getMegaMenuHost } from './mega-menu-host.js';
import { renderPlainPanel } from './mega-menu-failed-parts.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';
import { WarMegaMenuBaseRenderLinks } from './mega-menu-base-render-links.js';

/** Panel section, featured and item rendering of the mega menu. */
export abstract class WarMegaMenuBaseRenderPanels extends WarMegaMenuBaseRenderLinks {
  private renderPanelBody(item: WarMegaMenuItem): TemplateResult {
    return hasFeatureFailed(this, 'panel')
      ? renderPlainPanel(getMegaMenuHost(this), item)
      : (this.renderFeature('panel', 'body', item) as TemplateResult);
  }
  private renderMenuItem(item: WarMegaMenuItem, index: number): TemplateResult {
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
              @pointerenter=${(e: PointerEvent) => host.handlePointerEnter(item, e)}
              @pointerleave=${(e: PointerEvent) => host.handlePointerLeave(e, 'item')}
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
              @click=${(e: Event) => host.handleLinkClick({ id: item.id, label: item.label, href: item.href }, item, e)}
              >${common}</a
            >`
      }
    </li>`;
  }
}
