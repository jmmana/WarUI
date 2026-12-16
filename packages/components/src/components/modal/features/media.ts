/**
 * Modal media viewer with gallery navigation and zoom.
 * Roadmap IDs: MODA-A03-F07.
 */
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export const styles = css`
  .media {
    margin: 0;
    text-align: center;
    overflow: auto;
  }
  .media img,
  .media video {
    max-width: 100%;
    transform: scale(var(--_zoom, 1));
    transform-origin: top center;
  }
`;

export function showMedia(host: WarModal, index: number): void {
  const self = internal(host);
  const total = host.media.length;
  if (!total) return;
  host.mediaIndex = (index + total) % total;
  self.zoom = 1;
  self.requestUpdate();
}

export function zoomBy(host: WarModal, delta: number): void {
  const self = internal(host);
  self.zoom = Math.min(4, Math.max(0.5, self.zoom + delta));
  self.requestUpdate();
}

export function onKeyDown(host: WarModal, event: KeyboardEvent): boolean {
  const self = internal(host);
  if (
    !host.media.length ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  )
    return false;
  const forward = (event.key === 'ArrowRight') !== (self.direction === 'rtl');
  showMedia(host, host.mediaIndex + (forward ? 1 : -1));
  return true;
}

export function render(host: WarModal) {
  const self = internal(host);
  const item = host.media[host.mediaIndex];
  if (!item) return nothing;
  const control = (key: string, glyph: string, action: () => void) =>
    html`<button type="button" aria-label=${self.text(key)} @click=${action}>
      ${glyph}
    </button>`;
  return html`<figure
    class="media"
    part="media"
    style=${styleMap({ '--_zoom': String(self.zoom) })}
  >
    ${
      item.type === 'video'
        ? html`<video src=${item.src} controls aria-label=${item.alt}></video>`
        : html`<img src=${item.src} alt=${item.alt} />`
    }
    <figcaption>
      ${item.caption ?? item.alt} (${host.mediaIndex + 1}/${host.media.length})
    </figcaption>
    ${control('previous', '‹', () => showMedia(host, host.mediaIndex - 1))}
    ${control('next', '›', () => showMedia(host, host.mediaIndex + 1))}
    ${control('zoomOut', '−', () => zoomBy(host, -0.5))}
    ${control('zoomIn', '+', () => zoomBy(host, 0.5))}
  </figure>`;
}
