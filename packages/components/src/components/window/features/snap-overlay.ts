/**
 * Window snap-zone preview, alignment guides and drag inertia glide.
 * Roadmap IDs: WIND-A03-F05, WIND-A03-F06, WIND-A03-F07, WIND-A03-F08.
 */
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarWindowBounds } from '../window-geometry.js';
import type { WarWindow } from '../war-window.js';
import type { WindowInternals } from './internals.js';

const internal = (host: WarWindow) => host as unknown as WindowInternals;

export const styles = css`
  .preview,
  .guide {
    position: fixed;
    pointer-events: none;
    z-index: 1;
  }
  .preview {
    border: 2px dashed var(--war-color-focus-ring);
    background: color-mix(
      in srgb,
      var(--war-color-focus-ring) 12%,
      transparent
    );
  }
  .guide {
    background: var(--war-color-focus-ring);
  }
`;

export function glide(host: WarWindow, vx: number, vy: number): void {
  const self = internal(host);
  if (self.reducedMotion) return;
  const frame = (): void => {
    vx *= host.friction;
    vy *= host.friction;
    if (!self.shown || Math.abs(vx) + Math.abs(vy) < 1) return;
    const box = host.getBounds();
    if (self.setBounds({ x: box.x + vx, y: box.y + vy }, 'user'))
      self.scheduleFrame(frame);
  };
  self.scheduleFrame(frame);
}

export function render(host: WarWindow) {
  const self = internal(host);
  if (!self.previewBox && !self.guides.length) return nothing;
  const origin = self.origin();
  const area = self.area();
  const rtl = self.rtl;
  const place = (box: WarWindowBounds) =>
    styleMap({
      left: `${origin.x + (rtl ? area.width - box.x - box.width : box.x)}px`,
      top: `${origin.y + box.y}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    });
  return html`${
    self.previewBox
      ? html`<div
          class="preview"
          part="snap-preview"
          style=${place(self.previewBox)}
        ></div>`
      : nothing
  }${self.guides.map(
    (guide) =>
      html`<div
        class="guide"
        part="guide"
        style=${place(
          guide.axis === 'x'
            ? { x: guide.at, y: 0, width: 1, height: area.height }
            : { x: 0, y: guide.at, width: area.width, height: 1 },
        )}
      ></div>`,
  )}`;
}
