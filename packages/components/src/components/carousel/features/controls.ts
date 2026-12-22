import { html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import type { CarouselHost } from '../carousel-host.js';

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

/** Renders the fraction or the progress bar pagination. */
export function renderCount(host: CarouselHost, kind: 'fraction' | 'progress', snaps: number[], page: number) {
  if (kind === 'fraction')
    return html`<span class="fraction" part="fraction" aria-hidden="true"
      >${host.format(page + 1)} / ${host.format(snaps.length)}</span
    >`;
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
}

/** Renders the play and pause button. */
export function renderPlayButton(host: CarouselHost) {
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

/** Moves between tab pages with the arrow keys. */
export function handleTabKey(host: CarouselHost, event: KeyboardEvent, i: number, snaps: number[]): void {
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

/** Renders the autoplay ring or bar. */
export function renderIndicator(host: CarouselHost) {
  if (host.pagination === 'story') return nothing;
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

/** Turns a wheel or trackpad swipe into one page. */
export function handleWheel(host: CarouselHost, event: WheelEvent): void {
  if (!host.owns(event)) return;
  const delta = host.vertical
    ? event.deltaY
    : Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.shiftKey
        ? event.deltaY
        : 0;
  if (Math.abs(delta) < 4) return;
  const now = host.now();
  event.preventDefault();
  if (now - host.lastWheel < 350) return;
  host.lastWheel = now;
  const forward = host.rtl && !host.vertical ? delta < 0 : delta > 0;
  if (forward) host.next('wheel');
  else host.prev('wheel');
}
