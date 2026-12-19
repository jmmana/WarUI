import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { localized, type WarCarouselItem } from './carousel-model.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

/** Executes slideBody for WarCarousel. */
export function slideBody(host: CarouselHost, item: WarCarouselItem, index: number,): TemplateResult | string | Node {
  if (host.renderItem) return host.renderItem(item, index);
  const caption = localized(item.caption, host.language);
  if (item.src) {
    const lazy = host.lazyLoadImages;
    return html`<figure>
      <img
        src=${lazy ? nothing : item.src}
        data-src=${lazy ? item.src : nothing}
        alt=${item.alt ?? ''}
      />
      ${caption ? html`<figcaption>${host.isolate(caption)}</figcaption>` : nothing}
    </figure>`;
  }
  return html`${host.isolate(caption || String(item.alt ?? ''))}`;
}

/** Executes slotted for WarCarousel. */
export function slotted(host: CarouselHost): TemplateResult {
  return html`<slot @slotchange=${host.onSlotChange}></slot>`;
}

/** Executes firstPaintVars for WarCarousel. */
export function firstPaintVars(host: CarouselHost): Record<string, string> {
  const per = host.perView;
  const gap = host.layout.gap;
  const vars: Record<string, string> = {};
  if (host.layout.slidesPerView !== 'auto')
    vars['--_slide-initial'] = `calc((100% - ${gap * (per - 1)}px) / ${per})`;
  if (host.aspectRatio && host.aspectRatio !== 'auto')
    vars['--_ratio-initial'] = host.aspectRatio;
  return vars;
}

/** Executes renderSlides for WarCarousel. */
export function renderSlides(host: CarouselHost): TemplateResult {
  if (!host.items.length) return host.slotted();
  const from = host.virtualFrom;
  const to = host.virtualTo;
  const total = host.items.length;
  const slide =
    Number.parseFloat(host.style?.getPropertyValue('--_slide')) || 0;
  const step = slide + host.layout.gap;
  const spacer = (count: number) =>
    host.virtualize && count > 0 && step
      ? html`<div
          class="spacer"
          aria-hidden="true"
          style=${styleMap({
            flex: `0 0 ${count * step - host.layout.gap}px`,
          })}
        ></div>`
      : nothing;
  return html`${spacer(from)}${repeat(
    host.items.slice(from, to),
    (item, i) => item.id ?? from + i,
    (item, i) => {
      const index = from + i;
      return html`<div
        class="slide"
        part="slide"
        data-war-slide=${index}
        data-text=${item.src ? nothing : ''}
        role="group"
        aria-roledescription=${host.text('carouselSlide')}
        aria-label=${host.text('carouselSlideOf', { index: host.format(index + 1), count: host.format(total) })}
      >
        ${host.slideBody(item, index)}
      </div>`;
    },
  )}${spacer(total - to)}`;
}

/** Executes captionOf for WarCarousel. */
export function captionOf(host: CarouselHost, index: number): string {
  const item = host.items[index];
  if (item) return localized(item.caption, host.language);
  const slide = host.slides[index - (host.virtualize ? host.virtualFrom : 0)];
  return (slide?.getAttribute('data-caption') ?? '').trim();
}
