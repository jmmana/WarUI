import { html, nothing } from 'lit';
import { enumOr } from '../../base/variants.js';
import { MODES, BACKDROPS } from './drawer-constants.js';
import type { DrawerHost } from './drawer-host.js';
import type { WarDrawer } from './war-drawer.js';

/** Executes panelStyle for WarDrawer. */
export function panelStyle(host: DrawerHost): string {
  const vertical = host.vertical;
  const fallback = vertical
    ? 'var(--war-drawer-height, 16rem)'
    : 'var(--war-drawer-width, 20rem)';
  const size = host.requestedSize() || fallback;
  const clamped =
    size === 'auto'
      ? 'fit-content'
      : host.fullscreen || (host.collapsed && !host.peeking)
        ? size
        : `clamp(${host.minSize || '0px'}, ${size}, ${host.maxSize || '100%'})`;
  if (host.mode === 'permanent')
    return `${vertical ? 'block-size' : 'inline-size'}:${clamped}`;
  const gutter = host.fullscreen ? '0px' : host.viewportGutter || '0px';
  const limit = `calc(100% - ${gutter})`;
  const property = vertical ? 'height' : 'width';
  return size === 'auto'
    ? `${property}:fit-content;max-${property}:min(${host.maxSize || '100%'}, ${limit})`
    : `${property}:min(${clamped}, ${limit})`;
}

/** Renders the drawer header with heading, description, slots, and close button. */
function renderDrawerHeader(host: DrawerHost, permanent: boolean) {
  return html`<header part="header">
    ${host.heading || host.description
      ? html`<div class="titles">
          <h2 part="heading" id="heading" dir="auto">${host.heading}</h2>
          ${host.description ? html`<p part="description" id="description" dir="auto">${host.description}</p>` : nothing}
        </div>`
      : nothing}
    <slot name="header"></slot>
    <span class="actions"><slot name="header-actions"></slot></span>
    ${host.noCloseButton || permanent
      ? nothing
      : html`<button type="button" class="close" part="close-button" aria-label=${host.closeLabel || host.i18n.message('drawerClose')} @click=${() => void host.request(false, 'button', 'user')}><span aria-hidden="true">&#x2715;</span></button>`}
  </header>`;
}

/** Renders the drawer panel container with header, body, footer, and resize handle. */
function renderDrawerPanel(host: DrawerHost, modal: boolean, permanent: boolean, role: string | typeof nothing, label: string) {
  return html`<div
    class="panel ${host.resolvedPlacement}"
    part="panel"
    style=${host.panelStyle()}
    role=${modal ? nothing : role}
    aria-label=${modal || host.heading ? nothing : label}
    aria-labelledby=${!modal && host.heading ? 'heading' : nothing}
    aria-busy=${host.loading ? 'true' : nothing}
    data-placement=${host.resolvedPlacement}
    dir=${host.detected ?? nothing}
    tabindex=${permanent && host.hotkey ? '-1' : nothing}
    @pointerdown=${host.onSwipeDown}
    @pointermove=${host.onSwipeMove}
    @pointerup=${host.onSwipeUp}
    @pointercancel=${host.onSwipeCancel}
    @pointerenter=${host.onPeek}
    @pointerleave=${host.onPeek}
    @focusin=${host.onPeek}
    @focusout=${host.onPeek}
  >
    ${host.renderFeature('swipe', 'grabber')}
    ${renderDrawerHeader(host, permanent)}
    <div class="body" part="body" @scroll=${host.onBodyScroll}>
      ${
        host.contentState === 'loading'
          ? html`<p part="fallback" role="status">${host.fallback}</p>`
          : nothing
      }
      <slot @slotchange=${host.measureScrollEnd}></slot>
    </div>
    ${host.renderFeature('status', 'loading')}
    <footer part="footer" class=${host.footerFilled ? 'filled' : ''}>
      <slot name="footer" @slotchange=${host.onFooterSlot}></slot>
    </footer>
    ${host.renderFeature('resize')}
  </div>`;
}

/** Executes render for WarDrawer. */
export function render(host: DrawerHost) {
  const mode = enumOr(host.mode, MODES, 'temporary');
  const modal = mode === 'temporary';
  const permanent = mode === 'permanent';
  const instant = host.hasAttribute('data-instant');
  const classes = `root ${mode}${instant ? ' instant' : ''}`;
  // A `role` on the host replaces the default landmark.
  const role = host.hasAttribute('role')
    ? nothing
    : permanent
      ? 'navigation'
      : 'complementary';
  const label = host.label || host.i18n.message('drawerLabel');
  const panel = renderDrawerPanel(host, modal, permanent, role, label);
  const scrim =
    modal && host.backdrop !== 'none'
      ? html`<div
          class="scrim ${enumOr(host.backdrop, BACKDROPS, 'dimmed')}"
          part="backdrop"
          @pointerdown=${() => (host.pressedScrim = true)}
          @click=${host.onScrimClick}
        ></div>`
      : nothing;
  // Outside the dialog, which is not rendered while closed.
  const edge = host.renderFeature('swipe', 'edge', modal);
  const live = host.renderFeature('status', 'live');
  if (modal)
    return html`${edge}${live}
      <dialog
        class=${classes}
        aria-label=${host.heading ? nothing : label}
        aria-labelledby=${host.heading ? 'heading' : nothing}
        aria-describedby=${host.description ? 'description' : nothing}
        aria-modal=${host.contained ? nothing : 'true'}
        @keydown=${host.onKeydown}
        @cancel=${host.onCancel}
      >
        ${scrim}${panel}
      </dialog>`;
  return html`${edge}${live}
    <div
      class=${classes}
      ?hidden=${!permanent && host.phase === 'closed'}
      @keydown=${host.onKeydown}
    >
      ${panel}
    </div>`;
}
