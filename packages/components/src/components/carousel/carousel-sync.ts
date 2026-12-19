import { parseSlideHash, type WarCarouselCause } from './carousel-model.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

/** Executes loadNear for WarCarousel. */
export function loadNear(host: CarouselHost): void {
  if (!host.lazyLoadImages) return;
  const from = host.activeIndex - host.preloadAdjacent;
  const to =
    host.activeIndex + Math.ceil(host.perView) + host.preloadAdjacent;
  host.slides.forEach((slide, i) => {
    if (i < from || i >= to) return;
    for (const img of slide.querySelectorAll<HTMLImageElement>(
      'img[data-src]',
    )) {
      const src = img.getAttribute('data-src') ?? '';
      const srcset = img.getAttribute('data-srcset');
      if (srcset) img.setAttribute('srcset', srcset);
      img.setAttribute('src', src);
      img.removeAttribute('data-src');
      img.setAttribute('data-war-loading', '');
    }
  });
}

/** Executes onMedia for WarCarousel. */
export function onMedia(host: CarouselHost, event: Event): void {
  const img = event.composedPath()[0];
  if (!(img instanceof HTMLImageElement)) return;
  if (event.type === 'load') {
    img.setAttribute('data-war-loaded', '');
    img.removeAttribute('data-war-loading');
    return;
  }
  if (img.hasAttribute('data-war-failed')) return;
  img.setAttribute('data-war-failed', '');
  const slide = img.closest('[data-war-slide], .slide');
  slide?.setAttribute('data-war-failed', '');
  if (host.fallbackSrc && img.getAttribute('src') !== host.fallbackSrc) {
    img.setAttribute(
      'alt',
      img.getAttribute('alt') || host.text('carouselBrokenImage'),
    );
    img.setAttribute('src', host.fallbackSrc);
  }
  host.send('image-error', {
    index: host.slides.indexOf(slide as HTMLElement),
    src: img.getAttribute('src') ?? '',
    fallback: Boolean(host.fallbackSrc),
  });
}

/** Executes readHash for WarCarousel. */
export function readHash(host: CarouselHost): void {
  if (!host.hashNavigation) return;
  const index = parseSlideHash(
    host.ownerDocument.defaultView?.location.hash ?? '',
    host.id || 'slide',
  );
  if (
    index !== null &&
    index >= 0 &&
    index < host.slideTotal &&
    index !== host.activeIndex
  )
    host.goTo(index, 'hash');
}

/** Executes writeHash for WarCarousel. */
export function writeHash(host: CarouselHost): void {
  if (!host.hashNavigation) return;
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  view.history.replaceState(
    null,
    '',
    `#${host.id || 'slide'}-${host.activeIndex + 1}`,
  );
}

/** Executes syncOther for WarCarousel. */
export function syncOther(host: CarouselHost, index: number, cause: WarCarouselCause): void {
  if (cause === 'sync') return;
  host.synced?.goTo(index, 'sync');
}
