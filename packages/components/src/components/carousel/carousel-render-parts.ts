import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { CarouselHost } from './carousel-host.js';

/** Renders the viewport: the loading skeleton or the scrolling track with its slides. */
export function renderViewport(host: CarouselHost, name: string) {
  const vertical = host.vertical;
  const layout = host.layout;
  return html`
            <div
              class="viewport"
              part="viewport"
              ?data-fade=${host.edgeFade}
              ?data-vertical=${vertical}
            >
              ${
                host.loading
                  ? html`<div
                      class="skeleton"
                      part="loading"
                      role="status"
                      aria-label=${host.text('kitLoading')}
                    >
                      ${Array.from({ length: Math.ceil(host.perView) }, () => html`<span></span>`)}
                    </div>`
                  : html`<div
                      class="track"
                      part="track"
                      tabindex="0"
                      @scroll=${host.onScroll}
                      @scrollend=${() => host.onScrollEnd()}
                      ?data-vertical=${vertical}
                      ?data-auto=${host.autoHeight}
                      ?data-layered=${host.layered}
                      ?data-rows=${layout.rows > 1}
                      ?data-drag=${host.draggable && !host.layered}
                      data-fill=${host.gridFill}
                      aria-label=${name}
                      style=${styleMap(host.firstPaintVars())}
                    >
                      ${host.renderSlides()}
                    </div>`
              }
            </div>
  `;
}

/** Renders the bar: bottom or pill arrows, pagination, indicator and play button. */
export function renderControlBar(
  host: CarouselHost,
  placement: string,
  bottomArrows: boolean,
) {
  return html`
          <div class="bar" part="bar">
            ${bottomArrows && placement === 'bottom' ? host.arrow('prev') : nothing}
            ${
              bottomArrows && placement === 'pill'
                ? html`<span class="pill-group"
                    >${host.arrow('prev')}${host.playButton()}${host.arrow('next')}</span
                  >`
                : nothing
            }
            <slot name="pagination">${host.pagesView()}</slot>
            ${host.indicator()}
            ${placement === 'pill' && bottomArrows ? nothing : host.playButton()}
            ${bottomArrows && placement === 'bottom' ? host.arrow('next') : nothing}
          </div>
  `;
}

/** Renders the range scrubber and the caption drawer. */
export function renderScrubAndCaption(host: CarouselHost, count: number, caption: string) {
  return html`
          ${
            host.showScrollbar && count > 1
              ? html`<input
                  class="scrub"
                  part="scrollbar"
                  type="range"
                  min="0"
                  max="1000"
                  aria-label=${host.text('carouselScrubber')}
                  ?disabled=${!host.draggableScrollbar}
                  @input=${host.onScrub}
                />`
              : nothing
          }
          ${
            host.captions === 'drawer'
              ? html`<div class="caption" part="caption" aria-live="off">
                  <slot name="caption"
                    >${caption ? host.isolate(caption) : nothing}</slot
                  >
                </div>`
              : nothing
          }
  `;
}

/** Renders the stage: arrows around the viewport, the controls slot, the bar, scrubber and caption. */
export function renderStage(
  host: CarouselHost,
  name: string,
  placement: string,
  showArrows: boolean,
  bottomArrows: boolean,
) {
  const count = host.slideTotal;
  const vertical = host.vertical;
  const caption = host.captionOf(host.activeIndex);
  return html`<div class="stage" ?data-vertical=${vertical}>
            ${showArrows && placement === 'outside' ? host.arrow('prev') : nothing}
            ${showArrows && placement === 'overlay' ? host.arrow('prev') : nothing}
            ${renderViewport(host, name)}
            ${showArrows && placement === 'overlay' ? host.arrow('next') : nothing}
            ${showArrows && placement === 'outside' ? host.arrow('next') : nothing}
          </div>
          <slot name="controls"></slot>
          ${renderControlBar(host, placement, bottomArrows)}
          ${renderScrubAndCaption(host, count, caption)}`;
}
