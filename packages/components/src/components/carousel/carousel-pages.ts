import type * as Controls from './features/controls.js';
import { html, nothing } from 'lit';
import type { CarouselHost } from './carousel-host.js';

/** Renders the story pagination once its feature has loaded. */
export function renderStoryPages(host: CarouselHost, snaps: number[], page: number, label: (n: number) => string) {
  return host.feature<typeof Controls>('controls')?.renderStoryPages(host, snaps, page, label);
}

/** Renders the tab pagination once its feature has loaded. */
export function renderTabPages(host: CarouselHost, snaps: number[], page: number) {
  return host.feature<typeof Controls>('controls')?.renderTabPages(host, snaps, page);
}

/** Renders the dot or number pagination, windowed when dynamic bullets are on. */
export function renderBulletPages(
  host: CarouselHost,
  snaps: number[],
  page: number,
  label: (n: number) => string,
) {
  const kind = host.pagination;
  const windowed = host.dynamicBullets;
  return html`<div
    class="pages"
    part="pagination"
    role="group"
    aria-label=${host.text('carouselPages')}
    data-style=${kind}
    ?data-dynamic=${windowed}
  >
    ${snaps.map((index, i) => {
      const far = Math.abs(i - page);
      if (windowed && far > 4) return nothing;
      return html`<button
        type="button"
        class=${kind === 'numbers' ? 'num' : 'dot'}
        part="bullet"
        aria-label=${label(i + 1)}
        aria-current=${i === page ? 'true' : 'false'}
        data-far=${windowed && far > 2 ? String(far - 2) : '0'}
        @click=${() => host.goTo(index, 'pagination')}
      >
        ${kind === 'numbers' ? host.format(i + 1) : nothing}
      </button>`;
    })}
  </div>`;
}
