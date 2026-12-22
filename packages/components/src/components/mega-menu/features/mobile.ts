/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
function handleSwipe(
  host: Host,
  event: PointerEvent): void {
  if (host.mobileMode !== 'drawer' || event.pointerType === 'mouse') return;
  const start = event.clientX;
  const up = (e: PointerEvent) => {
    host.ownerDocument.removeEventListener('pointerup', up);
    const delta = e.clientX - start;
    if ((host.direction === 'rtl' ? delta : -delta) > 60) {
      host.isMobileOpen = false;
      host.requestUpdate();
    }
  };
  host.ownerDocument.addEventListener('pointerup', up);
}

/** Handle a click on a mobile menu item that has a panel. */
function handleItemClick(host: Host, item: any, open: boolean) {
  if (host.mobileMode === 'drilldown') {
    host.drill = item.id;
    if (item.load && !host.loaded.has(item.id)) void host.fetchPanel(item);
    host.requestUpdate();
  } else if (open) host.closePanel('click');
  else host.open(item.id, 'click');
}

/** Render one mobile menu item as a panel button or a link. */
function renderItem(host: Host, item: any, menu: boolean) {
  const panel = host.hasPanel(item);
  const open = host.opened === item.id;
  return html`<li role=${menu ? 'none' : nothing}>
    ${
      panel
        ? html`<button
              type="button"
              class="item"
              part="item"
              aria-expanded=${host.mobileMode === 'drilldown' ? nothing : open ? 'true' : 'false'}
              @click=${() => handleItemClick(host, item, open)}
            >
              ${host.textFor(item.label)}${host.badge(item.badge)}<span
                aria-hidden="true"
                >${host.mobileMode === 'drilldown' ? '›' : open ? '▴' : '▾'}</span
              >
            </button>
            ${open && host.mobileMode !== 'drilldown' ? html`<div class="panel-inline">${host.renderPanelBody({ ...item, columns: 1 })}</div>` : nothing}`
        : html`<a
            class="item"
            part="item"
            href=${item.href ?? '#'}
            @click=${(e: Event) => host.handleLinkClick({ id: item.id, label: item.label, href: item.href }, item, e)}
            >${host.textFor(item.label)}</a
          >`
    }
  </li>`;
}

/** Render the drilled-down panel with its back button. */
function renderDrilled(host: Host, drilled: any) {
  return html`<button
      type="button"
      class="back"
      @click=${() => {
        host.drill = '';
        host.requestUpdate();
      }}
    >
      ‹ ${host.text('megaBack')}
    </button>
    <h3>${host.textFor(drilled.label)}</h3>
    ${host.renderPanelBody({ ...drilled, columns: 1 })}`;
}

/** Render the mobile drawer. */
export function render(host: Host, model: any) {
  const drawer = host.mobileMode === 'drawer';
  const drilled =
    host.mobileMode === 'drilldown'
      ? model.find((i: any) => i.id === host.drill)
      : undefined;
  const menu = host.pattern === 'menu';
  return html`<div
    class="drawer"
    id="mobile-menu"
    part="drawer"
    data-mode=${host.mobileMode}
    @pointerdown=${(e: PointerEvent) => handleSwipe(host, e)}
  >
    ${
      drawer
        ? html`<button
            type="button"
            class="back"
            @click=${() => {
              host.isMobileOpen = false;
              host.requestUpdate();
            }}
          >
            ${host.text('megaClose')}
          </button>`
        : nothing
    }
    ${host.searchable ? host.renderSearchBox() : nothing}
    ${
      drilled
        ? renderDrilled(host, drilled)
        : html`<ul role=${menu ? 'menu' : nothing}>
            ${model.map((item: any) => renderItem(host, item, menu))}
          </ul>`
    }
  </div>`;
}
