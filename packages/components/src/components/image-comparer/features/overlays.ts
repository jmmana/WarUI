/**
 * ImageComparer stage overlays: extra split dividers, ruler, crosshair,
 * annotation pins, and zoom minimap.
 * Roadmap IDs: IMAGE-A02-F03, IMAGE-A02-F06, IMAGE-A03-F03, IMAGE-A04-F03.
 */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarImageComparer } from '../war-image-comparer.js';
import type { ImageComparerInternals } from './internals.js';

const internal = (host: WarImageComparer) =>
  host as unknown as ImageComparerInternals;

/** The extra dividers: later pictures revealed from their own position. */
function renderDividers(host: WarImageComparer) {
  const self = internal(host);
  const vertical = host.orientation === 'vertical';
  if (host.mode !== 'slider' || !host.dividers.length) return nothing;
  return host.dividers.map(
    (d) =>
      html`<div
        class="layer"
        data-extra
        style=${styleMap({
          clipPath: vertical
            ? `inset(${d.at}% 0 0 0)`
            : `inset(0 0 0 ${d.at}%)`,
        })}
      >
        ${self.picture(d.src, '', d.label ?? '', 'extra')}
      </div>`,
  );
}

/** The crosshair lines that follow the pointer. */
function renderCrosshair(host: WarImageComparer) {
  const self = internal(host);
  const at = self.pointerAt ?? { x: 50, y: 50 };
  if (!host.crosshair || !self.pointerAt) return nothing;
  return html`<span
      class="cross"
      part="crosshair"
      style=${styleMap({
        left: `${at.x}%`,
        top: '0',
        bottom: '0',
        borderLeftWidth: '1px',
      })}
    ></span
    ><span
      class="cross"
      style=${styleMap({
        top: `${at.y}%`,
        left: '0',
        right: '0',
        borderTopWidth: '1px',
      })}
    ></span>`;
}

/** The annotation pins placed on the stage. */
function renderPins(host: WarImageComparer) {
  const self = internal(host);
  return host.notes.map(
    (n) =>
      html`<button
        type="button"
        class="pin"
        part="pin"
        style=${styleMap({ left: `${n.x}%`, top: `${n.y}%` })}
        title=${n.text}
        aria-label=${n.text}
        @pointerdown=${(e: Event) => e.stopPropagation()}
        @click=${() => self.speak(n.text, 'minimal')}
      >
        •
      </button>`,
  );
}

/** The zoom minimap with the visible window. */
function renderMinimap(host: WarImageComparer) {
  const self = internal(host);
  if (!host.minimap || self.view.zoom <= 1) return nothing;
  return html`<div class="map" part="minimap">
    <img src=${host.afterSrc} alt="" />
    <span
      style=${styleMap({
        width: `${100 / self.view.zoom}%`,
        height: `${100 / self.view.zoom}%`,
        left: `${50 - 50 / self.view.zoom - self.view.x / self.view.zoom / 4}%`,
        top: `${50 - 50 / self.view.zoom - self.view.y / self.view.zoom / 2.5}%`,
      })}
    ></span>
  </div>`;
}

export function render(host: WarImageComparer, slot?: string) {
  if (slot === 'dividers') return renderDividers(host);
  return html`
    ${host.ruler ? html`<div class="ruler" part="ruler"></div>` : nothing}
    ${renderCrosshair(host)} ${renderPins(host)} ${renderMinimap(host)}
  `;
}
