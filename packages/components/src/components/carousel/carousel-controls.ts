import { html, nothing, svg, type TemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { nearestSnap } from './carousel-model.js';
import { chevron } from './carousel-constants.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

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
export function playButton(host: CarouselHost): TemplateResult | typeof nothing {
  if (!host.autoplay) return nothing;
  const playing = host.playing;
  const running =
    host.userChoice !== 'pause' &&
    !(host.reducedMotion && host.userChoice !== 'play');
  return html`<button
    type="button"
    class="play"
    part="play"
    aria-label=${host.text(running ? 'carouselPause' : 'carouselPlay')}
    aria-pressed=${running ? 'true' : 'false'}
    data-playing=${playing ? 'true' : 'false'}
    @click=${() => (running ? host.pause() : host.play())}
  >
    <slot name=${running ? 'pause-icon' : 'play-icon'}
      >${running ? '⏸' : '▶'}</slot
    >
  </button>`;
}

/** Executes pagesView for WarCarousel. */
export function pagesView(host: CarouselHost): TemplateResult | typeof nothing {
  const kind = host.pagination;
  if (kind === 'none' || host.slideTotal < 2) return nothing;
  const snaps = host.getSnaps();
  const page = nearestSnap(snaps, host.activeIndex);
  const label = (n: number) =>
    host.text('carouselGoTo', { index: host.format(n) });
  if (kind === 'fraction')
    return html`<span class="fraction" part="fraction" aria-hidden="true"
      >${host.format(page + 1)} / ${host.format(snaps.length)}</span
    >`;
  if (kind === 'progress')
    return html`<div
      class="meter"
      part="progress"
      role="progressbar"
      aria-label=${host.text('carouselProgress')}
      aria-valuemin="0"
      aria-valuemax=${snaps.length}
      aria-valuenow=${page + 1}
    >
      <span></span>
    </div>`;
  if (kind === 'story')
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
  if (kind === 'tabs')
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

/** Executes tabKey for WarCarousel. */
export function tabKey(host: CarouselHost, event: KeyboardEvent, i: number, snaps: number[]): void {
  const rtl = host.rtl ? -1 : 1;
  let to = i;
  if (event.key === 'ArrowRight') to = i + rtl;
  else if (event.key === 'ArrowLeft') to = i - rtl;
  else if (event.key === 'Home') to = 0;
  else if (event.key === 'End') to = snaps.length - 1;
  else return;
  event.preventDefault();
  event.stopPropagation();
  to = Math.min(Math.max(0, to), snaps.length - 1);
  host.goTo(snaps[to]!, 'pagination');
  void host.updateComplete.then(() =>
    host.renderRoot.querySelectorAll<HTMLElement>('[role=tab]')[to]?.focus(),
  );
}

/** Executes indicator for WarCarousel. */
export function indicator(host: CarouselHost): TemplateResult | typeof nothing {
  if (
    host.autoplayIndicator === 'none' ||
    !host.autoplay ||
    host.pagination === 'story'
  )
    return nothing;
  const key = `${host.activeIndex}-${host.userChoice}`;
  if (host.autoplayIndicator === 'ring')
    return html`${keyed(
      key,
      html`<svg
        class="ring"
        part="progress"
        viewBox="0 0 36 36"
        role="presentation"
      >
        <circle cx="18" cy="18" r="15.9" pathLength="100"></circle>
        <circle cx="18" cy="18" r="15.9" pathLength="100"></circle>
      </svg>`,
    )}`;
  return html`<div class="ap" part="progress" aria-hidden="true">
    ${keyed(key, html`<i></i>`)}
  </div>`;
}
