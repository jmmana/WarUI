/**
 * ImageViewer pixel inspector panel and high-zoom pixel grid overlay.
 * Roadmap IDs: IMAG2-A02-F12.
 */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarImageViewer } from '../war-image-viewer.js';
import type { ImageViewerInternals } from './internals.js';

const internal = (host: WarImageViewer) =>
  host as unknown as ImageViewerInternals;

export function render(host: WarImageViewer, slot?: string) {
  if (slot === 'grid') {
    if (!host.pixelGrid || host.zoom < 4) return nothing;
    return html`<div
      class="pixel-grid"
      part="pixel-grid-lines"
      aria-hidden="true"
      style=${styleMap({
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        backgroundImage: `linear-gradient(to right, ${'rgb'}(0 0 0 / 0.35) 1px, transparent 1px), linear-gradient(to bottom, ${'rgb'}(0 0 0 / 0.35) 1px, transparent 1px)`,
        backgroundSize: `${host.zoom}px ${host.zoom}px`,
      })}
    ></div>`;
  }
  if (!host.inspector) return nothing;
  const self = internal(host);
  return html`<div part="inspector" role="status" aria-live="polite">
    ${
      self.pixel
        ? html`<span>x ${self.pixel.x}, y ${self.pixel.y}</span> ${
              self.pixel.hex
                ? html`<span
                      class="swatch"
                      style=${styleMap({
                        background: self.pixel.css,
                        display: 'inline-block',
                        inlineSize: '1em',
                        blockSize: '1em',
                        border: '1px solid currentColor',
                      })}
                    ></span>
                    <code>${self.pixel.hex}</code>
                    <code>${self.pixel.css}</code>
                    <button
                      type="button"
                      @click=${() =>
                        void host.ownerDocument.defaultView?.navigator.clipboard
                          ?.writeText(self.pixel!.hex)
                          .catch(() => {})}
                    >
                      Copy
                    </button>`
                : html`<span>colour unavailable for this source</span>`
            }`
        : html`<span>Move the pointer over the image.</span>`
    }
  </div>`;
}
