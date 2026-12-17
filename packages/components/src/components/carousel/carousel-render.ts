import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

/** Executes render for WarCarousel. */
export function render(host: CarouselHost): TemplateResult {
  const count = host.slideTotal;
  const empty =
    !host.loading && !host.error && count === 0 && !host.slides.length;
  const status = host.error
    ? host.renderStatus(false)
    : empty
      ? host.renderStatus(true)
      : null;
  const labelFrom = (id: string) =>
    id
      ? ((host.getRootNode() as Document)
          .getElementById?.(id)
          ?.textContent?.trim() ?? '')
      : '';
  const name =
    host.label || labelFrom(host.labelledby) || host.text('carouselLabel');
  const detail = labelFrom(host.describedby);
  const placement = host.arrowPlacement;
  const showArrows = host.arrows && count > 1;
  const bottomArrows =
    showArrows && (placement === 'bottom' || placement === 'pill');
  const vertical = host.vertical;
  const layout = host.layout;
  const caption = host.captionOf(host.activeIndex);
  const body = html`<section
      class="root"
      part="root"
      role="region"
      aria-roledescription=${host.text('carouselLabel').toLowerCase()}
      aria-label=${name}
      aria-description=${detail || nothing}
      data-arrows=${placement}
      data-variant=${host.arrowVariant}
      @keydown=${host.onKeydown}
      @focusin=${host.onFocusIn}
      @focusout=${host.onFocusOut}
      @pointerenter=${host.onEnter}
      @pointerleave=${host.onLeave}
      @pointerdown=${host.onPointerDown}
      @pointermove=${host.onPointerMove}
      @pointerup=${host.onPointerUp}
      @pointercancel=${host.onPointerUp}
      @click=${host.onClick}
      @dblclick=${host.onDblClick}
      @wheel=${host.onWheel}
    >
      ${
        host.skipHref
          ? html`<a class="skip" href=${host.skipHref}
              >${host.text('carouselSkip')}</a
            >`
          : nothing
      }
      ${
        status ??
        html`<div class="stage" ?data-vertical=${vertical}>
            ${showArrows && placement === 'outside' ? host.arrow('prev') : nothing}
            ${showArrows && placement === 'overlay' ? host.arrow('prev') : nothing}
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
            ${showArrows && placement === 'overlay' ? host.arrow('next') : nothing}
            ${showArrows && placement === 'outside' ? host.arrow('next') : nothing}
          </div>
          <slot name="controls"></slot>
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
          }`
      }
    </section>
    ${host.renderExtras()}`;
  return host.kit(body);
}
