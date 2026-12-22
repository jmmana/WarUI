import type * as Controls from './features/controls.js';
import { html, nothing, type TemplateResult } from 'lit';
import { nearestSnap } from './carousel-model.js';
import { chevron } from './carousel-constants.js';
import { renderBulletPages, renderStoryPages, renderTabPages } from './carousel-pages.js';
import type { CarouselHost } from './carousel-host.js';

/** Executes arrow for WarCarousel. */
export function arrow(host: CarouselHost, dir: 'prev' | 'next'): TemplateResult {
  const state = host.getState();
  const disabled = dir === 'prev' ? !state.canPrev : !state.canNext;
  return html`<button
    type="button"
    class="arrow"
    part="arrow arrow-${dir}"
    data-dir=${dir}
    aria-label=${host.text(dir === 'prev' ? 'carouselPrev' : 'carouselNext')}
    aria-disabled=${disabled ? 'true' : 'false'}
    ?disabled=${disabled}
    @click=${() => (dir === 'prev' ? host.prev('button') : host.next('button'))}
  >
    <slot name="${dir}-icon">${chevron}</slot>
  </button>`;
}

/** Executes playButton for WarCarousel. */
export function getPlayButton(host: CarouselHost): TemplateResult | typeof nothing {
  if (!host.autoplay) return nothing;
  return host.feature<typeof Controls>('controls')?.renderPlayButton(host) ?? nothing;
}

/** Executes pagesView for WarCarousel. */
export function renderPagesView(host: CarouselHost): TemplateResult | typeof nothing {
  const kind = host.pagination;
  if (kind === 'none' || host.slideTotal < 2) return nothing;
  const snaps = host.getSnaps();
  const page = nearestSnap(snaps, host.activeIndex);
  const label = (n: number) =>
    host.text('carouselGoTo', { index: host.format(n) });
  if (kind === 'fraction' || kind === 'progress')
    return host.feature<typeof Controls>('controls')?.renderCount(host, kind, snaps, page) ?? nothing;
  if (kind === 'story') return renderStoryPages(host, snaps, page, label) ?? nothing;
  if (kind === 'tabs') return renderTabPages(host, snaps, page) ?? nothing;
  return renderBulletPages(host, snaps, page, label);
}

/** Moves between tab pages with the arrow keys. */
export function handleTabKey(host: CarouselHost, event: KeyboardEvent, i: number, snaps: number[]): void {
  host.feature<typeof Controls>('controls')?.handleTabKey(host, event, i, snaps);
}

/** Executes indicator for WarCarousel. */
export function getIndicator(host: CarouselHost): TemplateResult | typeof nothing {
  if (host.autoplayIndicator === 'none' || !host.autoplay) return nothing;
  return host.feature<typeof Controls>('controls')?.renderIndicator(host) ?? nothing;
}

export { renderPagesView as pagesView };
