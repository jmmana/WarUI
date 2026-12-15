/**
 * Lightbox zoom minimap, ambient backdrop blur and watermark overlay.
 * Roadmap IDs: LBOX-A04-F08, LBOX-A04-F09.
 */
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarLightbox } from '../war-lightbox.js';
import type { LightboxInternals } from './internals.js';

const internal = (host: WarLightbox) => host as unknown as LightboxInternals;

export const styles = css`
  .ambient {
    position: absolute;
    inset: -2rem;
    background-size: cover;
    background-position: center;
    filter: blur(var(--war-lightbox-ambient-blur, 40px));
    opacity: 0.55;
    pointer-events: none;
  }
  .watermark {
    position: absolute;
    inset-block-end: 0.75rem;
    inset-inline-end: 0.75rem;
    opacity: var(--war-lightbox-watermark-opacity, 0.5);
    pointer-events: none;
    font-weight: 700;
  }
  .minimap {
    position: absolute;
    inline-size: 7rem;
    aspect-ratio: 4 / 3;
    border: 1px solid var(--_border);
    background: var(--_surface);
    inset-block-end: 0.5rem;
    inset-inline-start: 0.5rem;
  }
  .minimap[data-position='top-end'] {
    inset: 0.5rem 0.5rem auto auto;
  }
  .minimap img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: contain;
  }
  .minimap span {
    position: absolute;
    border: 2px solid var(--_accent);
    box-sizing: border-box;
  }
`;

export function render(
  host: WarLightbox,
  where: 'minimap' | 'ambient' | 'watermark',
) {
  const self = internal(host);
  const item = self.current;
  if (where === 'ambient') {
    const ambient = host.ambient && item ? self.thumb(item) : '';
    return ambient
      ? html`<div
          class="ambient"
          aria-hidden="true"
          style=${styleMap({ 'background-image': `url("${ambient}")` })}
        ></div>`
      : nothing;
  }
  if (where === 'watermark') {
    return host.watermark
      ? html`<span class="watermark" aria-hidden="true"
          >${host.watermark}</span
        >`
      : nothing;
  }
  if (!host.minimap || !item || self.view.zoom <= 1) return nothing;
  const box = self.stageBox;
  const size = 100 / self.view.zoom;
  const left =
    50 - size / 2 - (self.view.x / (box?.width || 1) / self.view.zoom) * 100;
  const top =
    50 - size / 2 - (self.view.y / (box?.height || 1) / self.view.zoom) * 100;
  return html`<div
    class="minimap"
    data-position=${host.minimapPosition}
    aria-hidden="true"
  >
    <img src=${self.source(host.index)} alt="" />
    <span
      style=${styleMap({
        left: `${left}%`,
        top: `${top}%`,
        width: `${size}%`,
        height: `${size}%`,
      })}
    ></span>
  </div>`;
}
