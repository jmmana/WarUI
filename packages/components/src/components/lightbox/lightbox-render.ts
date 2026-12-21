import { html, nothing, type TemplateResult } from 'lit';
import '@warlockcode/warui-themes';
import { resolveTheme } from '../../base/theme-scope.js';
import { buildDialogStyle } from './lightbox-render-style.js';
import {
  renderBar,
  renderFoot,
  renderStageArea,
} from './lightbox-render-regions.js';
import type { LightboxHost } from './lightbox-host.js';

/** Renders the caption under the stage, or nothing when hidden. */
function renderCaption(host: LightboxHost): unknown {
  const item = host.current;
  if (!item?.caption || host.captionPosition === 'hidden') return nothing;
  return html`<div
    class="caption"
    part="caption"
    data-position=${host.captionPosition}
  >
    ${host.bidi === 'off' ? item.caption : html`<bdi>${item.caption}</bdi>`}
  </div>`;
}

/** Closes on backdrop clicks and dismisses the context menu on other clicks. */
function handleDialogClick(host: LightboxHost, event: MouseEvent) {
  const target = event.composedPath()[0] as Element;
  // A click on the dialog box itself is a click on the backdrop.
  if (target.tagName === 'DIALOG' && host.closeOnBackdrop)
    host.close('backdrop');
  else if (host.panel === 'menu') {
    host.panel = null;
    host.requestUpdate();
  }
}

/** Keeps the dialog open on Escape unless closing on Escape is enabled. */
function handleDialogCancel(host: LightboxHost, event: Event) {
  event.preventDefault();
  if (host.closeOnEscape) host.close('keyboard');
}

/** Renders the nonce-carrying style element when a CSP nonce is set. */
function renderNonceStyle(host: LightboxHost): unknown {
  return host.nonce
    ? html`<style nonce=${host.nonce}>
        :host {
          --war-lightbox-nonce: 1;
        }
      </style>`
    : nothing;
}

/** Renders the frame with bar, stage, side panels, footer and popup. */
function renderFrame(host: LightboxHost, label: string): unknown {
  const side = host.thumbPosition !== 'bottom';
  const thumbs =
    host.thumbnails && host.slides.length > 1
      ? host.renderFeature('thumbnails', side)
      : nothing;
  const caption = renderCaption(host);
  return html`
    <div class="frame">
      ${host.renderFeature('minimap', 'ambient')} ${renderBar(host, label)}
      <div class="main">
        ${side && host.thumbPosition === 'start' ? thumbs : nothing}
        ${renderStageArea(host)}
        ${side && host.thumbPosition === 'end' ? thumbs : nothing}
        ${host.renderFeature('infoPanel')}
      </div>
      ${renderFoot(host, caption, thumbs, side)}
      ${host.renderFeature('overlays', 'panels')}
      ${
        host.popup
          ? html`<div class="popup" role="status">${host.popup}</div>`
          : nothing
      }
    </div>
  `;
}

/** Executes render for WarLightbox. */
export function render(host: LightboxHost): TemplateResult {
  const label = host.label || host.text('lightboxLabel');
  const prefersDark =
    host.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')
      .matches ?? false;
  const style = buildDialogStyle(host);
  return html`<dialog
    part="dialog"
    aria-label=${host.getAttribute('aria-label') ?? label}
    aria-describedby="description"
    data-testid=${host.testid ?? nothing}
    data-theme=${resolveTheme(host, host.theme, prefersDark)}
    data-mode=${host.mode}
    data-transition=${host.zoomFromThumb ? 'zoom' : host.transition}
    data-size=${host.size}
    data-density=${host.density}
    data-touch=${host.touchTargets}
    data-motion=${host.motion}
    data-forced=${host.forcedColors}
    data-state=${host.view.zoom > 1 ? 'zoomed' : 'fit'}
    data-tier=${host.narrow && host.responsive ? 'compact' : 'full'}
    ?data-expanded=${host.expanded}
    ?data-autohide=${host.autoHide}
    ?data-printing=${host.printing}
    style=${style}
    @cancel=${(e: Event) => handleDialogCancel(host, e)}
    @keydown=${(e: KeyboardEvent) => host.onKeyDown(e)}
    @click=${(e: MouseEvent) => handleDialogClick(host, e)}
  >
    ${renderNonceStyle(host)} ${renderFrame(host, label)}
  </dialog>`;
}
