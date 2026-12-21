import { html, nothing } from 'lit';
import { onServer } from '../../base/server-dialog.js';
import type { ModalHost } from './modal-host.js';

/** Renders the modal panel, screen-reader description, and spotlight chrome. */
function renderDialogInner(host: ModalHost, full: true | undefined): unknown {
  return html`${host.lazyParts && !host.opened ? nothing : host.renderPanel(full)}
    <span class="sr" id="description">${host.description}</span>
    ${host.renderFeature('chrome', 'spotlight')}`;
}

/** Resolves dialog state, ARIA role, and aria-describedby target. @exception default-path */
function resolveDialogAttributes(host: ModalHost): { state: string; role: string; describedBy: string | typeof nothing; ariaLabel: string | typeof nothing; labelledBy: string | typeof nothing; busy: string | typeof nothing } {
  const state = !host.open
    ? 'closed'
    : host.busy
      ? 'busy'
      : host.loading
        ? 'loading'
        : 'open';
  const role =
    host.severity === 'danger' || host.severity === 'warning'
      ? 'alertdialog'
      : host.kind;
  const describedBy = host.description
    ? 'description'
    : host.subtitle
      ? 'subtitle'
      : host.kind === 'alertdialog' ||
          host.severity === 'danger' ||
          host.severity === 'warning'
        ? 'body'
        : nothing;
  return {
    state,
    role,
    describedBy,
    ariaLabel: !host.heading && host.label ? host.label : nothing,
    labelledBy: host.heading ? 'title' : nothing,
    busy: host.busy ? 'true' : nothing,
  };
}

/** Executes render for WarModal. @exception default-path */
export function render(host: ModalHost) {
  const full =
    host.fullscreen || host.narrow || host.view === 'maximized' || undefined;
  const attrs = resolveDialogAttributes(host);
  // The server paints an open dialog; the client then promotes it to modal.
  return html`<dialog
    ?open=${onServer() && host.open}
    ?data-ssr=${onServer() && host.open}
    part="dialog"
    tabindex="-1"
    dir=${host.getAttribute('dir') ?? nothing}
    data-density=${host.density}
    data-testid=${host.testId || nothing}
    data-state=${attrs.state}
    data-size=${host.size}
    data-modal=${String(!host.passive)}
    data-mode=${host.mode}
    data-layout-kind=${host.layout}
    data-backdrop=${host.backdropVariant}
    data-placement=${host.placement}
    data-variant=${host.variant}
    data-edge=${host.edge}
    data-transition=${host.transition}
    ?data-full=${Boolean(full)}
    ?data-flush=${host.flush}
    ?data-safe=${!host.noSafeAreas}
    ?data-responsive=${!host.noResponsive && host.variant === 'dialog'}
    ?data-minimized=${host.view === 'minimized'}
    role=${attrs.role}
    data-severity=${host.severity || nothing}
    data-motion=${host.paused ? 'reduce' : host.motion}
    data-elevation=${host.elevation}
    ?data-dividers=${host.dividers}
    data-scroll-sticky=${String(!host.noSticky)}
    aria-modal=${String(!host.passive)}
    aria-busy=${attrs.busy} aria-labelledby=${attrs.labelledBy} aria-label=${attrs.ariaLabel}
    aria-describedby=${attrs.describedBy}
    @keydown=${host.onKeyDown}
    @cancel=${host.onCancel}
    @close=${host.onNativeClose}
    @pointerdown=${host.onPointerDown}
    @click=${host.onBackdropClick}
    @pointerenter=${host.onPointer} @pointermove=${host.onPointer}
    @pointerleave=${() => host.hold(false)}
    @focusin=${host.onFocusIn}
    @focusout=${() => host.hold(false)}
  >
    ${renderDialogInner(host, full)}
  </dialog>`;
}
