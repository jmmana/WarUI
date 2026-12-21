import { slideSize } from './carousel-model.js';
import type { CarouselHost } from './carousel-host.js';

/** Executes measure for WarCarousel. */
export function measure(host: CarouselHost): void {
  const viewport = host.renderRoot?.querySelector<HTMLElement>('.viewport');
  const track = host.track;
  if (!viewport || !track) return;
  const layout = host.layout;
  const vertical = host.vertical;
  const view = vertical ? track.clientHeight : viewport.clientWidth;
  const auto = layout.slidesPerView === 'auto';
  const per = host.perView;
  const gap = layout.gap;
  const padS = host.centerMode ? 0 : host.paddingStart;
  const padE = host.centerMode ? 0 : host.paddingEnd;
  const size = auto ? 0 : slideSize(view - padS - padE, per, gap);
  const pad = host.centerMode && !auto ? Math.max(0, (view - size) / 2) : 0;
  const values: Record<string, string> = {
    '--_gap': `${gap}px`,
    '--_slide': auto ? 'auto' : size > 0 ? `${size}px` : `${100 / per}%`,
    '--_pad-s': `${host.centerMode ? pad : padS}px`,
    '--_pad-e': `${host.centerMode ? pad : padE}px`,
    '--_rows': String(layout.rows),
    '--_cols': String(Math.ceil(host.slideTotal / layout.rows)),
    '--_snap': host.centerMode ? 'center' : host.align,
    '--_ratio':
      host.aspectRatio && host.aspectRatio !== 'auto'
        ? host.aspectRatio
        : 'auto',
    '--_ap-state': host.playing ? 'running' : 'paused',
  };
  const key = JSON.stringify(values);
  if (key !== host.measured) {
    host.measured = key;
    for (const [name, value] of Object.entries(values))
      host.setHostVar(name, value);
  }
  if (host.autoHeight && !vertical) {
    const slide =
      host.slides[
        host.activeIndex - (host.virtualize ? host.virtualFrom : 0)
      ];
    const height = slide?.offsetHeight ?? 0;
    host.setHostVar('--_h', height ? `${height}px` : 'auto');
  } else host.setHostVar('--_h', 'auto');
}

/** Gives a slide its group role and "n of m" label unless the author set one. */
function applySlideLabel(host: CarouselHost, slide: HTMLElement, index: number, total: number): void {
  slide.setAttribute('role', slide.getAttribute('role') ?? 'group');
  slide.setAttribute('aria-roledescription', host.text('carouselSlide'));
  // A label written by the author is kept.
  if (
    !slide.hasAttribute('aria-labelledby') &&
    (slide.hasAttribute('data-war-labelled') ||
      !slide.hasAttribute('aria-label'))
  ) {
    slide.setAttribute('data-war-labelled', '');
    slide.setAttribute(
      'aria-label',
      host.text('carouselSlideOf', {
        index: host.format(index + 1),
        count: host.format(total),
      }),
    );
  }
}

/** Sets the parallax factor of nested nodes and the low-quality placeholder of a slide image. */
function applySlideMedia(slide: HTMLElement): void {
  for (const node of slide.querySelectorAll<HTMLElement>(
    '[data-war-parallax]',
  )) {
    const factor = Number(node.getAttribute('data-war-parallax')) || 0.5;
    node.style.setProperty('--war-pf', String(factor));
  }
  const img = slide.querySelector<HTMLImageElement>('img[data-placeholder]');
  if (img && !slide.hasAttribute('data-war-lqip')) {
    slide.setAttribute('data-war-lqip', '');
    slide.style.setProperty(
      '--war-lqip',
      `url("${img.getAttribute('data-placeholder')}")`,
    );
  }
}

/** Executes decorate for WarCarousel. */
export function applySlideDecoration(host: CarouselHost): void {
  const slides = host.slides;
  const total = host.slideTotal;
  const keep = host.virtualize ? host.virtualFrom : 0;
  slides.forEach((slide, i) => {
    const index = i + keep;
    slide.setAttribute('data-war-slide', String(index));
    if (!host.items.length) applySlideLabel(host, slide, index, total);
    slide.toggleAttribute('data-war-active', index === host.activeIndex);
    slide.toggleAttribute('data-war-before', index < host.activeIndex);
    slide.toggleAttribute('data-war-zoomable', host.zoomable);
    slide.style.setProperty('--war-o', String(index - host.activeIndex));
    if (host.layered) {
      const nearer = Math.abs(index - host.activeIndex);
      slide.style.setProperty('--war-d', String(nearer));
    }
    applySlideMedia(slide);
  });
}

export { applySlideDecoration as decorate };
