import { html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import type { CarouselHost } from './carousel-host.js';

/** Renders the story-style pagination: one progress segment per page. */
export function renderStoryPages(host: CarouselHost, snaps: number[], page: number, label: (n: number) => string) {
  return html`<div
      class="story"
      part="pagination"
      role="group"
      aria-label=${host.text('carouselPages')}
    >
      ${snaps.map(
        (index, i) =>
          html`<button
            type="button"
            part="bullet"
            aria-label=${label(i + 1)}
            aria-current=${i === page ? 'true' : 'false'}
            data-state=${i < page ? 'done' : i === page ? 'active' : 'todo'}
            @click=${() => host.goTo(index, 'pagination')}
          >
            <span
              >${i === page ? keyed(`${host.activeIndex}-${host.userChoice}`, html`<i></i>`) : html`<i></i>`}</span
            >
          </button>`,
      )}
    </div>`;
}

/** Renders the tab-style pagination with arrow-key movement between pages. */
export function renderTabPages(host: CarouselHost, snaps: number[], page: number) {
  return html`<div
      class="pages"
      part="pagination"
      role="tablist"
      aria-label=${host.text('carouselPages')}
    >
      ${snaps.map(
        (index, i) =>
          html`<button
            type="button"
            role="tab"
            class="tab"
            part="bullet"
            aria-selected=${i === page ? 'true' : 'false'}
            tabindex=${i === page ? '0' : '-1'}
            @keydown=${(event: KeyboardEvent) => host.tabKey(event, i, snaps)}
            @click=${() => host.goTo(index, 'pagination')}
          >
            ${host.tabLabels[i] ?? host.format(i + 1)}
          </button>`,
      )}
    </div>`;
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
