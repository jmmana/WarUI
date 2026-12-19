import { stacks } from './sheet-stacks.js';
import { html, nothing } from 'lit';
import { onServer } from '../../base/server-dialog.js';
import { enumOr } from '../../base/variants.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarBottomSheetDetent } from './sheet-geometry.js';
import { BACKDROPS, VARIANTS, RADII, PRESETS } from './sheet-constants.js';
import type { BottomSheetHost } from './sheet-host.js';

/** Executes renderText for WarBottomSheet. */
export function renderText(host: BottomSheetHost, value: string) {
  return host.isolateBidi ? html`<bdi>${value}</bdi>` : value;
}

/** Executes renderFooter for WarBottomSheet. */
export function renderFooter(host: BottomSheetHost) {
  const presetActions = PRESETS[host.preset]?.actions ?? [];
  const filled =
    host.actions.length > 0 ||
    presetActions.length > 0 ||
    !!host.querySelector(':scope > [slot="footer"]');
  return html`<footer part="footer" ?hidden=${!filled}>
    <slot name="footer"></slot>
    ${host.renderFeature('actions', 'actions', presetActions)}
  </footer>`;
}

/** Executes renderHandle for WarBottomSheet. */
export function renderHandle(host: BottomSheetHost, detent: WarBottomSheetDetent | undefined) {
  if (!host.showHandle || host.takeover) return nothing;
  const several = host.resolved.length > 1;
  const slider = several && detent;
  return html`<div
    class="handle ${host.handlePosition === 'outside' ? 'outside' : ''}"
    part="handle"
    role=${slider ? 'slider' : nothing}
    tabindex=${slider ? '0' : nothing}
    aria-label=${slider ? host.getText('bottomSheetHandle') : nothing}
    aria-orientation=${slider ? 'vertical' : nothing}
    aria-valuemin=${slider ? '0' : nothing}
    aria-valuemax=${slider ? '100' : nothing}
    aria-valuenow=${slider ? host.getPercent(detent) : nothing}
    aria-valuetext=${slider ? host.getValueText(detent) : nothing}
    @keydown=${host.handleHandleKey}
  >
    <slot name="handle"><span class="pill" part="handle-pill"></span></slot>
  </div>`;
}

/** Resolves config defaults, stack displacement, CSS classes, and header flags for rendering. */
function computeSheetRenderState(host: BottomSheetHost) {
  const config = WarUIConfig.get();
  const defaults = config.bottomSheet ?? {};
  const backdrop = enumOr(
    host.backdrop || defaults.backdrop,
    BACKDROPS,
    'dim',
  );
  const variant = enumOr(
    host.variant || defaults.variant,
    VARIANTS,
    'default',
  );
  const radius = enumOr(host.radius || defaults.radius, RADII, '');
  const density = host.density || config.density || '';
  const preset = PRESETS[host.preset];
  const active = host.resolved.find((detent) => detent.id === host.snapPoint);
  const peeking = !!host.peekAt && host.snapPoint === host.peekAt;
  const stack = stacks.get(host.ownerDocument) ?? [];
  const above = stack.slice(stack.indexOf(host) + 1);
  const scaled =
    stack.includes(host) && above.some((sheet) => sheet.scaleParents);
  const displace = stack.includes(host) ? (above[0]?.displaceParent ?? 0) : 0;
  const contentSized = host.snapPoint === 'content';
  const hasFooterSlot = !!host.querySelector(':scope > [slot="footer"]');
  const classes = [
    'panel',
    variant,
    radius && `radius-${radius}`,
    `align-${host.align}`,
    density,
    host.safeArea ? 'safe' : '',
    host.containScroll ? '' : 'no-contain',
    contentSized ? 'content-sized' : '',
    hasFooterSlot || host.actions.length ? 'has-footer' : '',
    scaled ? 'scaled' : '',
    displace ? 'displaced' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const closeVisible =
    host.closeButton && (preset?.closeButton ?? true) && host.dismissible;
  const closeStart = host.closeButtonPosition === 'start';
  const hasDescription =
    !!host.description ||
    !!host.querySelector(':scope > [slot="description"]');
  return { backdrop, active, peeking, classes, closeVisible, closeStart, hasDescription };
}

/** Renders the header back button when local panel history or takeover mode is active. */
function renderSheetBackButton(host: BottomSheetHost) {
  return (
      host.panelHistory.length > 0 || host.takeover
        ? html`<button
            type="button"
            class="icon back"
            part="back-button"
            aria-label=${host.getText('bottomSheetBack')}
            @click=${() => {
              if (!host.back()) host.takeover = false;
            }}
          >
            <span aria-hidden="true"
              >${host.direction === 'rtl' ? '→' : '←'}</span
            >
          </button>`
        : nothing
    );
}

/** Renders the bottom sheet header region with back button, titles, tools slot, and close button. */
function renderSheetHeader(host: BottomSheetHost, closeVisible: boolean, closeStart: boolean, hasDescription: boolean) {
  const header = html`<header
    part="header"
    ?hidden=${
      !host.heading &&
      !hasDescription &&
      !closeVisible &&
      !host.takeover &&
      host.panelHistory.length === 0 &&
      !host.querySelector(':scope > [slot="header"],:scope > [slot="tools"]')
    }
  >
    ${renderSheetBackButton(host)}
    <div class="titles">
      <slot name="header"
        >${
          host.heading
            ? html`<h2 id="heading" part="heading">
                ${host.renderText(host.heading)}
              </h2>`
            : nothing
        }</slot
      >
      <div id="description" class="description" ?hidden=${!hasDescription}>
        <slot name="description">${host.renderText(host.description)}</slot>
      </div>
    </div>
    <slot name="tools"></slot>
    ${
      closeVisible
        ? html`<button
            type="button"
            class="icon close ${closeStart ? 'close-start' : ''}"
            part="close-button"
            aria-label=${host.getText('bottomSheetClose')}
            @click=${() => void host.handleValue(false, 'button', 'user')}
          >
            <span aria-hidden="true">&#x2715;</span>
          </button>`
        : nothing
    }
  </header>`;
  return header;
}

/** Renders the scrollable body region with optional sticky-off header, split aside, peek, and flow footer. */
function renderSheetBody(host: BottomSheetHost, header: unknown, peeking: boolean, flow: boolean, footer: unknown) {
  const body = html`<div
    class="body"
    part="body"
    @scroll=${host.handleBodyScroll}
  >
    ${host.stickyHeader ? nothing : header}
    <div class=${host.split ? 'split' : ''} ?hidden=${peeking}>
      <div><slot @slotchange=${() => host.applyLayout()}></slot></div>
      ${host.split ? html`<div><slot name="aside"></slot></div>` : nothing}
    </div>
    <div ?hidden=${!peeking}><slot name="peek"></slot></div>
    ${flow ? footer : nothing}
  </div>`;
  return body;
}

/** Renders the interactive bottom sheet panel surface, handle, header, body, footer, and live region. */
function renderSheetPanel(host: BottomSheetHost, classes: string, live: string, active: WarBottomSheetDetent | undefined, header: unknown, body: unknown, status: unknown, flow: boolean, footer: unknown) {
  return html`
      <div
        class=${classes}
        part="panel"
        tabindex="-1"
        lang=${live}
        @pointerdown=${host.handlePointerDown}
        @pointermove=${host.handlePointerMove}
        @pointerup=${host.handlePointerEnd}
        @pointercancel=${host.handlePointerEnd}
        @lostpointercapture=${host.handlePointerEnd}
        @touchstart=${host.handleTouchStart}
        @touchmove=${host.handleTouchMove}
        @touchend=${host.handleTouchEnd}
        @touchcancel=${host.handleTouchEnd}
      >
        ${
          host.headless
            ? html`<slot name="surface"></slot>`
            : html`${host.renderHandle(active)}
              ${host.stickyHeader ? header : nothing} ${body} ${status}
              ${flow ? nothing : footer}`
        }
        <div class="live" role="status" aria-live="polite">
          ${host.announcement}
        </div>
      </div>
  `;
}

/** Executes render for WarBottomSheet. */
export function render(host: BottomSheetHost) {
  const { backdrop, active, peeking, classes, closeVisible, closeStart, hasDescription } = computeSheetRenderState(host);
  const header = renderSheetHeader(host, closeVisible, closeStart, hasDescription);
  const footer = host.renderFooter();
  const flow = host.footerMode === 'flow' || !host.stickyFooter;
  const body = renderSheetBody(host, header, peeking, flow, footer);
  const status = host.renderFeature('actions', 'status');
  const live = host.getLanguage;
  const labelled = !host.label && !!host.heading;
  return html`
    ${host.renderFeature('edgeReveal')}
    <dialog
      ?open=${onServer() && host.open}
      ?data-ssr=${onServer() && host.open}
      ?data-visible=${onServer() && host.open}
      class="root ${host.hasAttribute('data-instant') ? 'instant' : ''}"
      role="dialog"
      aria-modal=${host.modal && !host.contained ? 'true' : 'false'}
      aria-label=${
        labelled
          ? nothing
          : host.label ||
            host.getAttribute('aria-label') ||
            host.getText('bottomSheetLabel')
      }
      aria-labelledby=${labelled ? 'heading' : nothing}
      aria-describedby=${hasDescription ? 'description' : nothing}
      aria-busy=${host.pending ? 'true' : nothing}
      @keydown=${host.handleKeydown}
      @cancel=${host.handleCancel}
    >
      ${
        host.modal && backdrop !== 'none'
          ? html`<div
              class="scrim ${backdrop}"
              part="backdrop"
              @click=${() =>
                void host.closeValue(
                  'backdrop',
                  host.dismissible && host.closeOnBackdrop,
                )}
            ></div>`
          : nothing
      }
      ${renderSheetPanel(host, classes, live, active, header, body, status, flow, footer)}
    </dialog>
  `;
}
