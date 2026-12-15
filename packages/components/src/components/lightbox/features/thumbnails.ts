/**
 * Lightbox thumbnail strip, overview grid and palette-colored group borders.
 * Roadmap IDs: LBOX-A03-F01, LBOX-A03-F02, LBOX-A03-F03, LBOX-A08-F07.
 */
import { colorScale } from '@warlockcode/warui-themes';
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarLightbox } from '../war-lightbox.js';
import type { LightboxInternals } from './internals.js';

const internal = (host: WarLightbox) => host as unknown as LightboxInternals;

export const styles = css`
  .thumbs {
    display: flex;
    gap: 0.35rem;
    overflow: auto;
    padding: 0.35rem;
    justify-content: safe center;
  }
  .thumbs[data-side] {
    flex-direction: column;
  }
  .thumbs button {
    padding: 0;
    flex: none;
    inline-size: var(--war-lightbox-thumb-size, 4rem);
    block-size: calc(var(--war-lightbox-thumb-size, 4rem) * 0.75);
    overflow: hidden;
  }
  .thumbs img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  .thumbs button[aria-current='true'] {
    border: 3px solid var(--_accent);
  }
  .overview {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: var(--_gap);
    overflow: auto;
    padding: var(--_gap);
    background: var(--_surface);
  }
  dialog[data-tier='compact'] .thumbs {
    display: none;
  }
`;

export function render(host: WarLightbox, side: boolean) {
  const self = internal(host);
  const total = self.slides.length;
  const start =
    total > 60 ? Math.max(0, Math.min(host.index - 25, total - 50)) : 0;
  const end = total > 60 ? start + 50 : total;
  const colors = host.palette ? colorScale(host.palette, 5) : [];
  const groups = [...new Set(host.items.map((i) => i.group ?? ''))];
  return html`<div class="thumbs" part="thumbnails" ?data-side=${side}>
    ${
      total > 60
        ? html`<small
            >${self.digits(start + 1)}–${self.digits(end)} /
            ${self.digits(total)}</small
          >`
        : nothing
    }
    ${self.slides.slice(start, end).map((item, i) => {
      const at = start + i;
      const src = self.thumb(item);
      const color = colors.length
        ? colors[groups.indexOf(item.group ?? '') % colors.length]
        : '';
      return html`<button
        type="button"
        aria-label=${self.name(at)}
        aria-current=${String(at === host.index)}
        style=${styleMap(color ? { border: `3px solid ${color}` } : {})}
        @click=${() => {
          self.panel = null;
          self.goTo(at, 'thumbnail');
          self.requestUpdate();
        }}
      >
        ${
          src
            ? html`<img src=${src} alt="" loading="lazy" />`
            : host.typeOf(item)
        }
      </button>`;
    })}
  </div>`;
}
