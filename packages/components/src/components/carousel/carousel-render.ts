import { html, nothing, type TemplateResult } from 'lit';
import { renderStage } from './carousel-render-parts.js';
import type { CarouselHost } from './carousel-host.js';

/** Resolves the region name and description from the label props or the referenced elements. */
function resolveCarouselLabels(host: CarouselHost): { name: string; detail: string } {
  const labelFrom = (id: string) =>
    id
      ? ((host.getRootNode() as Document)
          .getElementById?.(id)
          ?.textContent?.trim() ?? '')
      : '';
  return {
    name: host.label || labelFrom(host.labelledby) || host.text('carouselLabel'),
    detail: labelFrom(host.describedby),
  };
}

/** Executes render for WarCarousel. */
export function render(host: CarouselHost): TemplateResult {
  const count = host.slideTotal;
  const empty = !host.loading && count === 0 && !host.slides.length;
  const status = host.error ? host.renderStatus(false) : empty ? host.renderStatus(true) : null;
  const { name, detail } = resolveCarouselLabels(host);
  const placement = host.arrowPlacement;
  const showArrows = host.arrows && count > 1;
  const bottomArrows = showArrows && (placement === 'bottom' || placement === 'pill');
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
        renderStage(host, name, placement, showArrows, bottomArrows)
      }
    </section>
    ${host.renderExtras()}`;
  return host.kit(body);
}
